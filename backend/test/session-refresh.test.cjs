const { test } = require('node:test');
const assert = require('node:assert/strict');
const { startApi } = require('./support/workouts.cjs');

test('a lost refresh reply keeps the session, and used tokens retire older ones', async () => {
  const url = process.env.TEST_DATABASE_URL;
  assert.match(new URL(url).pathname, /^\/gymtracker_test_[a-z0-9]+$/);
  process.env.DATABASE_URL = url;
  const {
    DatabaseService,
  } = require('../dist/infrastructure/database/database.module');
  const db = new DatabaseService();
  let api;
  try {
    const started = await startApi(url);
    api = started.api;
    // A phone's session: the refresh cookie and the access token of one reply.
    const call = async (path, { cookie, access, body } = {}) => {
      const response = await fetch(started.base + '/accounts/' + path, {
        method: path === 'me' ? 'GET' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Gym-Request': '1',
          ...(cookie ? { Cookie: 'gt_refresh=' + cookie } : {}),
          ...(access ? { Authorization: 'Bearer ' + access } : {}),
        },
        body: path === 'me' ? undefined : JSON.stringify(body ?? {}),
      });
      const set = response.headers.get('set-cookie') ?? '';
      // Sign-out has no body.
      const json = await response.json().catch(() => ({}));
      return {
        status: response.status,
        cookie: /gt_refresh=([^;]+)/.exec(set)?.[1],
        access: json.data?.accessToken,
      };
    };
    const phone =
      '+9197' + String(Math.floor(Math.random() * 1e8)).padStart(8, '0');
    const signUp = async () => {
      const reply = await call('signup', {
        body: { name: 'Tester', phone, password: 'password1', code: '000000' },
      });
      assert.equal(reply.status, 201);
      return reply;
    };
    const logIn = async () => {
      const reply = await call('login', {
        body: { phone, password: 'password1' },
      });
      assert.ok(reply.cookie);
      return reply;
    };
    const refresh = (cookie) => call('refresh', { cookie });

    // Three replies are lost in a row. The old token still works.
    const first = await signUp();
    const lost = [];
    for (let i = 0; i < 3; i++) lost.push(await refresh(first.cookie));
    for (const reply of lost) assert.equal(reply.status, 200);
    const received = await refresh(first.cookie);
    assert.equal(received.status, 200);
    // Using the replacement retires the old token and the lost ones.
    const next = await refresh(received.cookie);
    assert.equal(next.status, 200);
    for (const { cookie } of [first, ...lost])
      assert.equal((await refresh(cookie)).status, 401);

    // An ordinary request also proves that the reply arrived.
    assert.equal((await call('me', { access: next.access })).status, 200);
    assert.equal((await refresh(received.cookie)).status, 401);
    const kept = await refresh(next.cookie);
    assert.equal(kept.status, 200);

    // Two refreshes at once: either reply may be the last to set the cookie.
    const pair = await logIn();
    const both = await Promise.all([
      refresh(pair.cookie),
      refresh(pair.cookie),
    ]);
    for (const reply of both) assert.equal(reply.status, 200);
    assert.equal((await call('me', { access: both[0].access })).status, 200);
    assert.equal((await refresh(both[1].cookie)).status, 200);

    // Other sessions, sign-out, expiry and a new security stamp still end it.
    const out = await logIn();
    const unseen = await refresh(out.cookie);
    await call('logout', { cookie: unseen.cookie });
    for (const { cookie } of [out, unseen])
      assert.equal((await refresh(cookie)).status, 401);
    assert.equal((await call('me', { access: unseen.access })).status, 401);
    const old = await logIn();
    const late = await refresh(old.cookie);
    await db.refreshToken.updateMany({
      where: { revokedAt: null },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    for (const { cookie } of [old, late, kept])
      assert.equal((await refresh(cookie)).status, 401);
    const stamped = await logIn();
    const replaced = await refresh(stamped.cookie);
    await call('recovery/reset', {
      body: { phone, code: '000000', password: 'password2' },
    });
    for (const { cookie } of [stamped, replaced])
      assert.equal((await refresh(cookie)).status, 401);
    assert.equal((await call('me', { access: replaced.access })).status, 401);
  } finally {
    api?.kill();
    await db.$disconnect();
  }
});

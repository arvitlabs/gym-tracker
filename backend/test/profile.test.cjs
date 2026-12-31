const { test } = require('node:test');
const assert = require('node:assert/strict');
const { prepareDatabase, startApi } = require('./support/workouts.cjs');

test('profile edits are validated, account-scoped and leave the plan alone', async () => {
  const url = process.env.TEST_DATABASE_URL;
  assert.match(new URL(url).pathname, /^\/gymtracker_test_[a-z0-9]+$/);
  process.env.DATABASE_URL = url;
  const {
    DatabaseService,
  } = require('../dist/infrastructure/database/database.module');
  const db = new DatabaseService();
  let api;
  try {
    await prepareDatabase(db);
    const started = await startApi(url);
    api = started.api;
    const { send, join } = started;
    const [owner, other] = await Promise.all([join(), join()]);
    const { data: before } = await send('/profile', owner.token);
    assert.deepEqual(before, {
      heightCm: 175,
      weightKg: 70,
      age: 27,
      goal: 'BUILD_MUSCLE',
      experience: 'BEGINNER',
      location: 'GYM',
      plan: { location: 'GYM', trainingDays: 5 },
    });
    const details = {
      heightCm: 176.5,
      weightKg: 71.25,
      age: 28,
      goal: 'GENERAL_FITNESS',
      experience: 'INTERMEDIATE',
    };
    const week = () => send('/plans/active/week?schedule=true', owner.token);
    const plan = (await week()).data;
    const stages = () =>
      db.userTrackState.findMany({
        where: { userId: owner.userId },
        orderBy: { trackId: 'asc' },
      });
    const positions = await stages();
    // Fields outside the contract are ignored.
    const saved = await send('/profile', owner.token, {
      ...details,
      location: 'HOME',
      trainingDays: 1,
      userId: other.userId,
    });
    assert.equal(saved.status, 200);
    assert.deepEqual(saved.data, { ...before, ...details });
    assert.deepEqual((await send('/profile', owner.token)).data, saved.data);
    assert.deepEqual((await week()).data, plan);
    assert.deepEqual(await stages(), positions);
    assert.deepEqual((await send('/profile', other.token)).data, before);
    for (const change of [
      { heightCm: 0 },
      { weightKg: 70.123 },
      { age: 27.5 },
      { goal: 'FAT_LOSS' },
      { experience: undefined },
    ])
      assert.equal(
        (await send('/profile', owner.token, { ...details, ...change })).status,
        400,
        JSON.stringify(change),
      );
    assert.equal((await send('/profile', 'bad')).status, 401);
    assert.deepEqual((await send('/profile', owner.token)).data, saved.data);
  } finally {
    api?.kill();
    await db.$disconnect();
  }
});

const { test, expect } = require('@playwright/test');
const { randomBytes, randomUUID, scryptSync } = require('node:crypto');
const { Client } = require('pg');
/* global caches, document, Image, indexedDB */

// Runs the production build against the real API and the disposable database.
test.use({ baseURL: 'http://127.0.0.1:4175', timezoneId: 'Asia/Kolkata' });

const answers = {
  heightCm: 175,
  weightKg: 70,
  age: 27,
  gender: 'Male',
  goal: 'BUILD_MUSCLE',
  experience: 'BEGINNER',
  location: 'GYM',
  trainingDays: 5,
  painAreas: [],
  postureConcerns: [],
  timeZone: 'Asia/Kolkata',
};

let db;
test.beforeAll(async () => {
  const url = process.env.TEST_DATABASE_URL;
  expect(new URL(url).pathname).toMatch(/^\/gymtracker_test_[a-z0-9]+$/);
  db = new Client({ connectionString: url });
  await db.connect();
});
test.afterAll(() => db?.end());

async function createAccount(request, weightKg = 70) {
  const id = randomUUID();
  const password = randomBytes(12).toString('hex');
  const phone =
    '98' + String(parseInt(id.slice(0, 7), 16) % 1e8).padStart(8, '0');
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  await db.query(
    'INSERT INTO "User" (id, phone, name, "passwordHash", "phoneVerifiedAt", "securityStamp") VALUES ($1, $2, $3, $4, now(), $5)',
    [id, '+91' + phone, 'Tester', `scrypt:${salt}:${hash}`, randomUUID()],
  );
  const headers = { 'X-Gym-Request': '1' };
  const login = await request.post('/api/accounts/login', {
    headers,
    data: { phone: '+91' + phone, password },
  });
  const { accessToken } = (await login.json()).data;
  const plan = await request.post('/api/onboarding/plan', {
    headers: { ...headers, Authorization: 'Bearer ' + accessToken },
    data: { ...answers, weightKg },
  });
  expect(plan.ok(), await plan.text()).toBe(true);
  return { id, phone, password };
}

async function signIn(page, account) {
  await page.getByLabel('Phone number').fill(account.phone);
  await page.getByLabel('Password', { exact: true }).fill(account.password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  // Sign-in returns to the page that asked for it.
  await expect(page).not.toHaveURL(/\/log-in$/);
}

const uploaded = async (account) =>
  (
    await db.query(
      'SELECT id, "durationSeconds" FROM "Workout" WHERE "userId" = $1',
      [account.id],
    )
  ).rows;

const phoneRows = (page, store) =>
  page.evaluate(async (name) => {
    const open = indexedDB.open('gym-tracker-workouts');
    await new Promise((done) => (open.onsuccess = done));
    const rows = open.result.transaction(name).objectStore(name).getAll();
    await new Promise((done) => (rows.onsuccess = done));
    open.result.close();
    return rows.result;
  }, store);

const escapeText = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Logs every set of the first weighted exercise, then finishes early.
async function logWorkout(page, beforeFinish = async () => {}) {
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(page).toHaveURL(/\/workout$/);
  await page.getByRole('button', { name: 'Mark as done' }).click();
  const [{ draft }] = await phoneRows(page, 'drafts');
  const exercise = draft.sections
    .flatMap((section) => section.items)
    .find((item) => item.loggingMethod === 'REPS_WEIGHT');
  const pick = async (name) => {
    await page.getByRole('button', { name: 'All exercises' }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: new RegExp('^' + name + ', ') })
      .first()
      .click();
  };
  await pick(escapeText(exercise.nameSnapshot));
  for (const { position } of exercise.sets) {
    await page
      .getByRole('spinbutton', { name: `Set ${position} weight in kg` })
      .fill(String(position * 2.5));
    await page
      .getByRole('spinbutton', { name: `Set ${position} reps` })
      .fill('6');
    await page.getByRole('button', { name: `Log set ${position}` }).click();
    await expect(
      page.getByRole('button', { name: `Unlog set ${position}` }),
    ).toBeVisible();
  }
  await beforeFinish(exercise);
  const last = draft.sections.flatMap((section) => section.items).at(-1);
  await pick(escapeText(last.nameSnapshot ?? ''));
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await page.getByRole('button', { name: 'Finish anyway' }).click();
  await expect(page).toHaveURL(/\/workout\/complete\//);
  return { id: draft.id, exercise };
}

// A page that opens while offline can send a request before the browser applies
// offline mode. The server would then replace a session the page never receives.
const block = (route) => route.abort('internetdisconnected');
async function goOffline(context, page) {
  await context.route('**/api/**', block);
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Go offline' }).click();
  await expect(page.getByText('Offline mode')).toBeVisible();
}
async function goOnline(context) {
  await context.unroute('**/api/**', block);
  await context.setOffline(false);
}

async function openDownloaded(page, account) {
  // A recent Monday always has a workout in the published plan.
  const monday = new Date();
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7) - 7);
  monday.setUTCHours(6, 0, 0, 0);
  await page.clock.setFixedTime(monday);
  await page.goto('/log-in');
  await signIn(page, account);
  await page.goto('/home');
  await expect(
    page.getByRole('button', { name: 'Start workout' }),
  ).toBeEnabled();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await expect(
    page.getByRole('button', { name: 'Start workout' }),
  ).toBeEnabled();
}

test('an offline workout survives reopening and a lost reply, then exists once', async ({
  page,
  context,
  playwright,
}) => {
  const request = await playwright.request.newContext({
    baseURL: 'http://127.0.0.1:4175',
  });
  const account = await createAccount(request);
  await openDownloaded(page, account);
  await goOffline(context, page);
  await page.reload();
  const { id, exercise } = await logWorkout(page, async (logged) => {
    await page.reload();
    await expect(
      page.getByRole('heading', { name: logged.nameSnapshot }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: /^Unlog set/ })).toHaveCount(
      logged.sets.length,
    );
    await expect(
      page.getByRole('spinbutton', { name: 'Set 1 weight in kg' }),
    ).toHaveValue('2.5');
    await page.getByRole('link', { name: /How to do this exercise/ }).click();
    await expect(
      page.getByRole('heading', { name: logged.nameSnapshot }),
    ).toBeVisible();
    await expect(
      page.getByRole('main').locator('ol > li').first(),
    ).toBeVisible();
    await page.getByRole('banner').getByRole('link').click();
    await expect(
      page.getByRole('button', { name: 'Unlog set 1' }),
    ).toBeVisible();
  });
  await expect(page.getByText(/when you’re back online/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/when you’re back online/)).toBeVisible();
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  expect(await uploaded(account)).toHaveLength(0);
  await page.goto('/progress');
  const history = page.getByRole('region', { name: 'History' });
  await expect(history.getByRole('listitem')).toHaveCount(1);
  await history.getByRole('link', { name: /Not uploaded yet/ }).click();
  await expect(page).toHaveURL(new RegExp('/progress/workouts/' + id));
  await expect(page.getByText(/when you’re back online/)).toBeVisible();
  await expect(
    page.getByRole('heading', { name: exercise.nameSnapshot }),
  ).toBeVisible();
  await expect(page.getByText('2.5 × 6')).toBeVisible();
  await page.goto('/workout/complete/' + id);

  // The server commits, but the phone never receives the reply.
  let lost = 0;
  await context.route('**/api/workouts', async (route) => {
    lost++;
    await route.fetch();
    // The reload below can end a retry that is still waiting here.
    await route.abort().catch(() => undefined);
  });
  await goOnline(context);
  await expect.poll(() => uploaded(account)).toHaveLength(1);
  await expect(page.getByText('Waiting to upload.')).toBeVisible();
  const [{ workout }] = await phoneRows(page, 'completed');
  expect(lost).toBeGreaterThan(0);
  expect((await phoneRows(page, 'completed'))[0].workout.syncStatus).toBe(
    'PENDING',
  );
  await context.unroute('**/api/workouts');
  await page.reload();
  await expect(
    page.getByText('Saved to your account.', { exact: true }),
  ).toBeVisible();

  expect(await phoneRows(page, 'completed')).toHaveLength(0);
  expect(await uploaded(account)).toEqual([
    { id, durationSeconds: workout.durationSeconds },
  ]);
  const sets = await db.query(
    'SELECT id, "actualReps", "actualWeightKg"::float8 AS weight, "doneAt" FROM "WorkoutSet" WHERE "workoutExerciseId" = $1 ORDER BY position',
    [exercise.id],
  );
  const local = workout.sections
    .flatMap((section) => section.items)
    .find((item) => item.id === exercise.id);
  expect(
    sets.rows.map((set) => ({ ...set, doneAt: set.doneAt.toISOString() })),
  ).toEqual(
    local.sets.map((set) => ({
      id: set.id,
      actualReps: set.actualReps,
      weight: Number(set.actualWeightKg),
      doneAt: set.doneAt,
    })),
  );
  const credits = await db.query(
    'SELECT 1 FROM "ExerciseSessionCredit" WHERE "workoutId" = $1',
    [id],
  );
  expect(credits.rowCount).toBe(1);
  // The uploaded copy replaces the one on the phone.
  await page.goto('/progress');
  await expect(history.getByRole('listitem')).toHaveCount(1);
  await expect(history).toContainText(/ended early/i);
  await expect(history).toContainText(/1\/\d+ main/);
  await expect(page.getByText(/Not uploaded yet/)).toHaveCount(0);
  await request.dispose();
});

test('an expired login and another account leave the queue with its owner', async ({
  page,
  context,
  playwright,
}) => {
  const requests = await Promise.all(
    [1, 2].map(() =>
      playwright.request.newContext({ baseURL: 'http://127.0.0.1:4175' }),
    ),
  );
  const [owner, other] = await Promise.all(
    requests.map((request, index) => createAccount(request, 70 + index)),
  );
  await openDownloaded(page, owner);
  await goOffline(context, page);
  const { id } = await logWorkout(page);
  await db.query(
    'UPDATE "RefreshToken" SET "revokedAt" = now() WHERE "userId" = $1',
    [owner.id],
  );
  await db.query('UPDATE "User" SET "securityStamp" = $2 WHERE id = $1', [
    owner.id,
    randomUUID(),
  ]);
  await goOnline(context);
  await expect(page).toHaveURL(/\/log-in$/);
  expect(await phoneRows(page, 'completed')).toHaveLength(1);

  await signIn(page, other);
  await page.goto('/home');
  await expect(
    page.getByRole('heading', { name: 'Hey, Tester' }),
  ).toBeVisible();
  await expect(page.getByText(/Waiting to upload/)).toHaveCount(0);
  await page.goto('/workout/complete/' + id);
  await expect(page.getByText('We couldn’t find this workout.')).toBeVisible();
  expect(await uploaded(other)).toHaveLength(0);
  expect(await uploaded(owner)).toHaveLength(0);
  await page.goto('/progress');
  await expect(page.getByText('No workouts yet')).toBeVisible();
  await expect(page.getByRole('region', { name: 'This week' })).toContainText(
    '0of 5',
  );
  await page.goto('/home');
  await expect(page.getByText('Done today')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Start workout' }),
  ).toBeEnabled();
  await page.goto('/profile');
  await expect(page.getByLabel('Weight · kg')).toHaveValue('71');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/log-in$/);

  await signIn(page, owner);
  await expect.poll(() => uploaded(owner)).toHaveLength(1);
  await expect.poll(() => phoneRows(page, 'completed')).toHaveLength(0);
  expect(await uploaded(other)).toHaveLength(0);
  await Promise.all(requests.map((request) => request.dispose()));
});

test('an offline workout counts once in progress before and after it uploads', async ({
  page,
  context,
  playwright,
}) => {
  const request = await playwright.request.newContext({
    baseURL: 'http://127.0.0.1:4175',
  });
  const account = await createAccount(request);
  await openDownloaded(page, account);
  await goOffline(context, page);
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(page).toHaveURL(/\/workout$/);
  const [{ draft }] = await phoneRows(page, 'drafts');
  const main = draft.sections.find(({ name }) => name === 'MAIN').items;
  // Three of the five main exercises, one set each.
  for (const exercise of main.slice(0, 3)) {
    await page.getByRole('button', { name: 'All exercises' }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: new RegExp('^' + exercise.nameSnapshot) })
      .first()
      .click();
    if (exercise.loggingMethod === 'REPS_WEIGHT')
      await page
        .getByRole('spinbutton', { name: 'Set 1 weight in kg' })
        .fill('20');
    await page.getByRole('button', { name: 'Log set 1', exact: true }).click();
    await expect(
      page.getByRole('button', { name: 'Unlog set 1' }),
    ).toBeVisible();
  }
  await page.getByRole('button', { name: 'All exercises' }).click();
  await page
    .getByRole('dialog')
    .locator('button[aria-label*="done"]')
    .last()
    .click();
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await page.getByRole('button', { name: 'Finish anyway' }).click();
  const card = page.getByRole('region', { name: 'Your progress' });
  await expect(card).toContainText('of 5 days this week');
  await expect(card).toContainText('1 of 20 this month');
  await page.goto('/home');
  await expect(page.getByText('Done today')).toBeVisible();
  await expect(page.getByText(/Waiting to upload/)).toBeVisible();
  const ring = card.getByRole('img', { name: '1 of 5 workout days this week' });
  await expect(ring).toBeVisible();
  await expect(card).toContainText('Your last saved progress');
  await goOnline(context);
  await expect.poll(() => uploaded(account)).toHaveLength(1);
  await expect(page.getByText(/Waiting to upload/)).toHaveCount(0);
  await expect(ring).toBeVisible();
  await expect(card).not.toContainText('last saved progress');
  await page.goto('/progress');
  await expect(page.getByRole('region', { name: 'This week' })).toContainText(
    '1of 5',
  );
  const day = new Date(draft.startedAt).getUTCDate();
  await expect(
    page.getByRole('img', { name: 'Workout days this month: ' + day }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'History' }).getByRole('listitem'),
  ).toHaveCount(1);
  await request.dispose();
});

const newAccount = async (playwright) => {
  const request = await playwright.request.newContext({
    baseURL: 'http://127.0.0.1:4175',
  });
  const account = await createAccount(request);
  await request.dispose();
  return account;
};
const prompt = (page) => page.getByRole('alertdialog', { name: 'No signal' });

test('a signal that reaches no server still asks, and offline mode ends by itself', async ({
  page,
  context,
  playwright,
}) => {
  await openDownloaded(page, await newAccount(playwright));
  // The phone keeps reporting that it is online.
  await context.route('**/api/**', block);
  await page.getByRole('link', { name: 'Progress', exact: true }).click();
  await expect(prompt(page)).toBeVisible();
  await expect
    .poll(() =>
      prompt(page).evaluate((dialog) =>
        dialog.contains(dialog.ownerDocument.activeElement),
      ),
    )
    .toBe(true);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Try again' }).last().click();
  await expect(prompt(page)).toContainText('Still no signal.');
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.getByRole('button', { name: 'Go offline' }).click();
  const label = page.getByText('Offline mode');
  await expect(label).toBeVisible();
  const asked = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/api/') && path !== '/api/health') asked.push(path);
  });
  for (const tab of ['Plan', 'Progress', 'Profile', 'Today']) {
    await page.getByRole('link', { name: tab, exact: true }).click();
    await expect(label).toBeVisible();
  }
  await expect(
    page.getByRole('button', { name: 'Start workout' }),
  ).toBeEnabled();
  expect(asked).toEqual([]);
  // Reopening the app without a server stays in offline mode.
  await page.reload();
  await expect(label).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Hey, Tester' }),
  ).toBeVisible();
  await expect(prompt(page)).toHaveCount(0);
  await context.unroute('**/api/**', block);
  await expect(page.getByText('You’re back online.').first()).toBeVisible({
    timeout: 15000,
  });
  await expect(label).toHaveCount(0);
});

test('a flickering signal never interrupts a workout', async ({
  page,
  context,
  playwright,
}) => {
  const account = await newAccount(playwright);
  await openDownloaded(page, account);
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(page).toHaveURL(/\/workout$/);
  await page.getByRole('button', { name: 'All exercises' }).click();
  await page
    .getByRole('dialog')
    .locator('button[aria-label*="sets"]')
    .first()
    .click();
  const banner = page.getByText('No signal · Still saving');
  for (const position of [1, 2, 3]) {
    const weight = page.getByRole('spinbutton', {
      name: `Set ${position} weight in kg`,
    });
    await weight.fill('3');
    await context.setOffline(true);
    await expect(banner).toBeVisible();
    await expect(prompt(page)).toHaveCount(0);
    await expect(weight).toBeFocused();
    await weight.pressSequentially('5');
    await expect(weight).toHaveValue('35');
    await page.getByRole('button', { name: `Log set ${position}` }).click();
    await expect(
      page.getByRole('button', { name: `Unlog set ${position}` }),
    ).toBeVisible();
    await context.setOffline(false);
    await expect(banner).toHaveCount(0);
  }
  await expect(page.getByRole('button', { name: /^Unlog set/ })).toHaveCount(3);
  await context.setOffline(true);
  await expect(banner).toBeVisible();
  // Leaving the workout asks, as on any other screen.
  await page.getByRole('link', { name: 'Pause and exit' }).click();
  await expect(prompt(page)).toBeVisible();
  await context.setOffline(false);
  await expect(prompt(page)).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Resume workout' }),
  ).toBeVisible();
});

test('a new exercise stage joins the running workout only before any set is logged', async ({
  page,
  playwright,
}) => {
  const account = await newAccount(playwright);
  await openDownloaded(page, account);
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(page).toHaveURL(/\/workout$/);
  const main = async () =>
    (await phoneRows(page, 'drafts'))[0].draft.sections.find(
      ({ name }) => name === 'MAIN',
    ).items;
  const staged = (await main()).filter(
    (item) => item.trackStageId && item.loggingMethod === 'REPS_WEIGHT',
  );
  const open = async (exercise) => {
    await page.getByRole('button', { name: 'All exercises' }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', {
        name: new RegExp('^' + escapeText(exercise.nameSnapshot) + ', '),
      })
      .first()
      .click();
  };
  const changeStage = async () => {
    await page.getByRole('link', { name: /How to do this exercise/ }).click();
    await page
      .getByRole('button', { name: /Review next exercise stage/ })
      .click();
  };
  const [first, second] = staged;
  const others = (await main()).filter(({ id }) => id !== first.id);
  await open(first);
  await changeStage();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('replaces this exercise');
  await dialog.getByRole('button', { name: /^Use / }).click();
  await expect(
    page.getByText('Exercise stage updated in this workout.').first(),
  ).toBeVisible();
  const replaced = (await main()).find(({ id }) => id === first.id);
  expect(replaced.trackStageId).not.toBe(first.trackStageId);
  expect(replaced.progressionTargetId).toBeTruthy();
  // Nothing else in the workout changed.
  expect((await main()).filter(({ id }) => id !== first.id)).toEqual(others);
  await page.getByRole('link', { name: 'Back', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: replaced.nameSnapshot, exact: true }),
  ).toBeVisible();
  for (const { position } of replaced.sets) {
    await page
      .getByRole('spinbutton', { name: `Set ${position} weight in kg` })
      .fill('20');
    await page.getByRole('button', { name: `Log set ${position}` }).click();
    await expect(
      page.getByRole('button', { name: `Unlog set ${position}` }),
    ).toBeVisible();
  }

  // With a logged set, the exercise stays for today.
  await open(second);
  await page.getByRole('spinbutton', { name: 'Set 1 weight in kg' }).fill('15');
  await page.getByRole('button', { name: 'Log set 1', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Unlog set 1' })).toBeVisible();
  await changeStage();
  await expect(dialog).toContainText('so it stays in this workout');
  await dialog.getByRole('button', { name: /^Use / }).click();
  await expect(
    page.getByText(/It starts with your next workout/).first(),
  ).toBeVisible();
  const kept = (await main()).find(({ id }) => id === second.id);
  expect(kept.trackStageId).toBe(second.trackStageId);
  expect(kept.sets[0].actualWeightKg).toBe('15');
  await page.getByRole('link', { name: 'Back', exact: true }).click();

  // The server accepts the workout as it was done.
  await page.getByRole('button', { name: 'All exercises' }).click();
  await dialog.locator('button[aria-label*="done"]').last().click();
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await page.getByRole('button', { name: 'Finish anyway' }).click();
  await expect(
    page.getByText('Saved to your account.', { exact: true }),
  ).toBeVisible();
  expect(await phoneRows(page, 'completed')).toHaveLength(0);
  const { rows } = await db.query(
    'SELECT e.id, e."trackStageId", (SELECT count(*)::int FROM "ExerciseSessionCredit" c WHERE c."stageId" = e."stageId") AS credits FROM "WorkoutExercise" e JOIN "Workout" w ON w.id = e."workoutId" WHERE w."userId" = $1 AND e.id = ANY($2)',
    [account.id, [first.id, second.id]],
  );
  const stored = Object.fromEntries(rows.map((row) => [row.id, row]));
  expect(stored[first.id].trackStageId).toBe(replaced.trackStageId);
  expect(stored[first.id].credits).toBe(1);
  expect(stored[second.id].trackStageId).toBe(second.trackStageId);
});

test('a lost refresh reply does not sign the user out', async ({
  page,
  context,
  playwright,
}) => {
  await openDownloaded(page, await newAccount(playwright));
  const before = await context.cookies();
  // The server replaces the token, but the phone never stores the new cookie.
  const reply = await page.request.post('/api/accounts/refresh', {
    headers: { 'X-Gym-Request': '1' },
  });
  expect(reply.ok()).toBe(true);
  expect(await context.cookies()).not.toEqual(before);
  await context.clearCookies();
  await context.addCookies(before);
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Hey, Tester' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Start workout' }),
  ).toBeEnabled();
  await expect(page).toHaveURL(/\/home$/);
});

test('changing workout offline saves the first one and swaps the days once', async ({
  page,
  context,
  playwright,
}) => {
  const account = await newAccount(playwright);
  const schedule = async () =>
    Object.fromEntries(
      (
        await db.query(
          `SELECT d.id, d.weekday FROM "PlanDay" d JOIN "Plan" p ON p.id = d."planId"
           WHERE p."userId" = $1 AND p.status = 'ACTIVE'`,
          [account.id],
        )
      ).rows.map(({ id, weekday }) => [weekday, id]),
    );
  const before = await schedule();
  await openDownloaded(page, account);
  await goOffline(context, page);
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(page).toHaveURL(/\/workout$/);
  await page.getByRole('button', { name: 'Mark as done' }).click();
  const [{ draft: first }] = await phoneRows(page, 'drafts');
  expect(first.sourceDayId).toBe(before.MONDAY);

  await page.getByRole('button', { name: 'Change workout' }).click();
  const sheet = page.getByRole('dialog');
  await sheet.getByRole('button', { name: /^Tue/ }).click();
  await expect(sheet).toContainText('moves to Tuesday.');
  await sheet.getByRole('button', { name: 'Start this workout' }).click();
  await sheet.getByRole('button', { name: 'Save it and change' }).click();
  await expect(sheet).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Mark as done' }),
  ).toBeVisible();
  await page.reload();
  const [{ draft: second }] = await phoneRows(page, 'drafts');
  expect(second.sourceDayId).toBe(before.TUESDAY);
  expect((await phoneRows(page, 'completed')).map((row) => row.key)).toEqual([
    `${account.id}:${first.id}`,
  ]);
  expect(await uploaded(account)).toEqual([]);

  await page.getByRole('button', { name: 'Mark as done' }).click();
  await page.getByRole('link', { name: 'Pause and exit' }).click();
  await goOnline(context);
  await expect.poll(() => uploaded(account)).toMatchObject([{ id: first.id }]);
  await expect
    .poll(schedule)
    .toMatchObject({ MONDAY: before.TUESDAY, TUESDAY: before.MONDAY });
  // The second workout is still running and finishes on its own.
  await page.getByRole('button', { name: 'Resume workout' }).click();
  await page.getByRole('button', { name: 'All exercises' }).click();
  await page
    .getByRole('dialog')
    .locator('button[aria-label*="done"]')
    .last()
    .click();
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await page.getByRole('button', { name: 'Finish anyway' }).click();
  await expect.poll(() => uploaded(account)).toHaveLength(2);
  expect(await schedule()).toMatchObject({
    MONDAY: before.TUESDAY,
    TUESDAY: before.MONDAY,
  });
});

test('the plan’s clips are on the phone before anyone watches them', async ({
  page,
  context,
  request,
}) => {
  const account = await createAccount(request);
  await page.goto('/plan');
  await signIn(page, account);
  await page.evaluate(() => navigator.serviceWorker.ready);
  const week = () =>
    page.evaluate(async () => {
      const open = indexedDB.open('gym-tracker');
      await new Promise((done) => (open.onsuccess = done));
      const rows = open.result
        .transaction('weeks')
        .objectStore('weeks')
        .getAll();
      await new Promise((done) => (rows.onsuccess = done));
      open.result.close();
      return rows.result[0]?.week;
    });
  await expect.poll(async () => Boolean(await week())).toBe(true);
  const urls = [
    ...new Set(
      (await week()).days
        .flatMap((day) => day.sections)
        .flatMap((section) => section.items)
        .flatMap((item) => item.exercise?.media ?? [])
        .filter((media) => media.purpose === 'MOVEMENT')
        .flatMap((media) => [media.url, media.posterUrl]),
    ),
  ];
  expect(urls.length).toBeGreaterThan(20);
  const saved = () =>
    page.evaluate(async () => {
      const cache = await caches.open('exercise-media');
      return (await cache.keys()).map((entry) => new URL(entry.url).pathname);
    });
  await expect
    .poll(async () => (await saved()).sort(), { timeout: 20000 })
    .toEqual(urls.sort());

  // The service worker controls the page after a reload.
  await page.reload();
  await context.setOffline(true);
  // A player asks for a part of the file, and a poster is an image request.
  const part = page.waitForResponse((response) =>
    response.url().endsWith('.mp4'),
  );
  const poster = urls.find((url) => url.endsWith('.webp'));
  const size = await page.evaluate(
    async ([video, image]) => {
      const player = document.createElement('video');
      player.preload = 'auto';
      player.src = video;
      document.body.append(player);
      const picture = new Image();
      picture.src = image;
      await picture.decode();
      return picture.naturalWidth;
    },
    [urls.find((url) => url.endsWith('.mp4')), poster],
  );
  expect(size).toBeGreaterThan(0);
  const response = await part;
  expect(response.status()).toBe(206);
  expect(response.fromServiceWorker()).toBe(true);
});

const { test, expect } = require('@playwright/test');
const {
  goOffline,
  mockReads,
  mockWorkouts,
  progress,
} = require('./support/reads.cjs');
/* global document, indexedDB */

test.use({ timezoneId: 'UTC', viewport: { width: 390, height: 844 } });

const lift = (id, name, sets = 1) => ({
  id: id + '-slot',
  targetId: id + '-target',
  exercise: { id, name, targetType: 'WEIGHT_REPS', targets: [] },
  dose: { targetSets: Array(sets).fill({ reps: 8, weightKg: '40' }) },
  stage: null,
});
const day = (id, weekday, position, focus, lifts) => ({
  id,
  weekday,
  position,
  focus,
  sections: [
    {
      id: id + '-warm',
      name: 'WARMUP',
      items: [{ id: id + '-cue', cue: 'Move gently' }],
    },
    { id: id + '-main', name: 'MAIN', items: lifts },
    {
      id: id + '-cool',
      name: 'COOLDOWN',
      items: [{ id: id + '-stretch', cue: 'Stretch' }],
    },
  ],
});
const plan = () => ({
  planId: 'plan',
  version: 1,
  location: 'GYM',
  days: [
    day('chest', 'MONDAY', 1, 'Chest & triceps', [
      lift('bench', 'Bench press'),
    ]),
    day('back', 'TUESDAY', 2, 'Back & biceps', [lift('row', 'Cable row')]),
    day('legs', 'WEDNESDAY', 3, 'Legs', [
      lift('squat', 'Back squat', 4),
      lift('hinge', 'Romanian deadlift', 3),
      lift('press', 'Leg press', 3),
      lift('curl', 'Leg curl'),
      lift('calf', 'Calf raise'),
    ]),
    day('shoulders', 'THURSDAY', 4, 'Shoulders & core', [
      lift('overhead', 'Overhead press'),
      lift('raise', 'Lateral raise'),
    ]),
  ],
});

/** Opens Today on Wednesday, unless another date is given. */
async function open(
  page,
  { date = '2027-01-06', done = ['chest'], at = '/home' } = {},
) {
  const week = plan();
  const server = { week, swaps: [], down: false, conflict: false };
  await page.clock.setFixedTime(new Date(date + 'T12:00:00Z'));
  await mockReads(page);
  await page.route('**/api/accounts/*', (route) =>
    route.fulfill({
      json: {
        success: true,
        data: {
          userId: 'start-account',
          name: 'Alex',
          destination: '/home',
          accessToken: 'test',
        },
      },
    }),
  );
  await page.route('**/api/plans/active/week?schedule=true', (route) =>
    route.fulfill({ json: { success: true, data: week } }),
  );
  await page.route('**/api/plans/active/week/swap', (route) => {
    const request = route.request().postDataJSON();
    if (server.conflict)
      return route.fulfill({
        status: 409,
        json: {
          success: false,
          error: { code: 'CONFLICT', message: 'Changed' },
        },
      });
    server.swaps.push(request);
    for (const entry of week.days)
      if (entry.id === request.dayId) entry.weekday = request.to;
      else if (entry.id === request.targetDayId) entry.weekday = request.from;
    week.version++;
    return route.fulfill({ json: { success: true, data: null } });
  });
  server.uploads = await mockWorkouts(page);
  await page.route(/\/api\/workouts\/progress\?/, (route) =>
    route.fulfill({
      json: { success: true, data: { ...progress, doneThisWeek: done } },
    }),
  );
  await page.goto(at);
  return server;
}

const sheet = (page) => page.getByRole('dialog');
const tapStart = (page) =>
  page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Start' })
    .click();
const choice = (page, name) => sheet(page).getByRole('button', { name });
const draftOf = (page) =>
  page.evaluate(async () => {
    const request = indexedDB.open('gym-tracker-workouts');
    await new Promise((resolve) => (request.onsuccess = resolve));
    const rows = request.result
      .transaction('drafts')
      .objectStore('drafts')
      .getAll();
    await new Promise((resolve) => (rows.onsuccess = resolve));
    request.result.close();
    return rows.result.map((row) => row.draft);
  });
async function logFirstSet(page) {
  await expect(page).toHaveURL(/\/workout$/);
  await page.getByRole('button', { name: 'Log set 1' }).click();
  await expect(page.getByRole('button', { name: 'Unlog set 1' })).toBeVisible();
}

test('the round Start button opens today’s workout and starts it from every tab', async ({
  page,
}) => {
  await open(page, { at: '/progress' });
  for (const tab of ['Today', 'Plan', 'Progress', 'Profile']) {
    await page.getByRole('link', { name: tab, exact: true }).click();
    await tapStart(page);
    await expect(
      sheet(page).getByRole('heading', { name: 'Legs' }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sheet(page)).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: 'Start', exact: true }),
    ).toBeFocused();
  }
  await tapStart(page);
  await expect(sheet(page)).toContainText('Today · Wednesday · Day 3 of 4');
  await expect(sheet(page)).toContainText(
    '5 main exercises · warm-up, main, stretch',
  );
  await expect(sheet(page)).toContainText('4 × 8 reps @ 40 kg');
  await expect(sheet(page)).toContainText('+ 2 more');
  await choice(page, 'Start workout').click();
  await expect(page).toHaveURL(/\/workout$/);
  await expect(sheet(page)).toHaveCount(0);
  const [draft] = await draftOf(page);
  expect(draft.sourceDayId).toBe('legs');

  // A second Start resumes the same workout.
  await page.getByRole('link', { name: 'Pause and exit' }).click();
  await tapStart(page);
  await expect(sheet(page)).toContainText('Workout already started');
  await expect(sheet(page)).toContainText('0 of 5 exercises done');
  await choice(page, 'Resume workout').click();
  await expect(page).toHaveURL(/\/workout$/);
  expect((await draftOf(page)).map(({ id }) => id)).toEqual([draft.id]);
});

test('a later workout swaps days, and a done or earlier one is an extra session', async ({
  page,
}) => {
  const server = await open(page);
  await page.getByRole('button', { name: 'Change workout' }).click();
  await expect(choice(page, /Chest & triceps/)).toContainText(
    'Done this week · do it again',
  );
  await expect(choice(page, /Back & biceps/)).toContainText('Extra session');
  await expect(choice(page, /Legs Planned for today/)).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(choice(page, /Shoulders/)).toContainText(
    'Swap — Legs moves to Thu',
  );
  await choice(page, /Chest & triceps/).click();
  await expect(sheet(page)).toContainText('Changed for today');
  await expect(sheet(page)).toContainText(
    'Extra session. Your week stays as planned.',
  );
  await expect(
    sheet(page).getByRole('heading', { name: 'Chest & triceps' }),
  ).toBeFocused();
  await choice(page, 'Start this workout').click();
  await expect(page).toHaveURL(/\/workout$/);
  expect(server.swaps).toEqual([]);
  expect((await draftOf(page))[0].sourceDayId).toBe('chest');

  // Nothing is logged, so changing again does not ask.
  await page.getByRole('button', { name: 'Change workout' }).click();
  await expect(choice(page, /Chest & triceps/)).toContainText('In progress');
  await choice(page, /Shoulders/).click();
  await expect(sheet(page)).toContainText('Swap: Legs moves to Thursday.');
  await choice(page, 'Start this workout').click();
  await expect(
    page.getByRole('heading', { name: 'Overhead press' }),
  ).toBeVisible();
  expect(server.swaps).toHaveLength(1);
  expect(server.swaps[0]).toMatchObject({
    dayId: 'shoulders',
    from: 'THURSDAY',
    to: 'WEDNESDAY',
    targetDayId: 'legs',
  });
  const drafts = await draftOf(page);
  expect(drafts.map(({ sourceDayId }) => sourceDayId)).toEqual(['shoulders']);
  expect(server.uploads).toEqual([]);
});

test('changing a running workout can keep it, save it or discard it', async ({
  page,
}) => {
  const server = await open(page);
  await page.getByRole('button', { name: 'Start workout' }).click();
  await logFirstSet(page);
  const [first] = await draftOf(page);
  const change = async (name) => {
    await page.getByRole('button', { name: 'Change workout' }).click();
    await choice(page, name).click();
    await choice(page, 'Start this workout').click();
    await expect(
      sheet(page).getByRole('heading', { name: 'Change workout?' }),
    ).toBeVisible();
  };
  await change(/Shoulders/);
  await expect(sheet(page)).toContainText('You’ve logged 1 exercise in Legs.');
  await choice(page, 'Keep going').click();
  await expect(page.getByRole('button', { name: 'Unlog set 1' })).toBeVisible();
  expect((await draftOf(page))[0].id).toBe(first.id);
  expect(server.swaps).toEqual([]);

  await change(/Shoulders/);
  await choice(page, 'Save it and change').click();
  await expect(
    page.getByRole('heading', { name: 'Overhead press' }),
  ).toBeVisible();
  await expect(page.getByRole('timer')).toHaveText('00:00');
  await expect(page.getByRole('button', { name: 'Unlog set 1' })).toHaveCount(
    0,
  );
  await expect.poll(() => server.uploads.length).toBe(1);
  expect(server.uploads[0].id).toBe(first.id);
  const logged = server.uploads[0].exercises
    .flatMap(({ sets }) => sets)
    .filter((set) => set.doneAt);
  expect(logged).toHaveLength(1);

  await logFirstSet(page);
  await change(/Chest/);
  await choice(page, 'Discard and change').click();
  await expect(
    page.getByRole('heading', { name: 'Bench press' }),
  ).toBeVisible();
  const drafts = await draftOf(page);
  expect(drafts.map(({ sourceDayId }) => sourceDayId)).toEqual(['chest']);
  expect(server.uploads).toHaveLength(1);
});

test('a running workout that already counts as done keeps its day', async ({
  page,
}) => {
  const server = await open(page);
  await page.getByRole('button', { name: 'Start workout' }).click();
  // Three of the five main exercises make a workout day.
  for (const name of ['Back squat', 'Romanian deadlift', 'Leg press']) {
    await expect(page.getByRole('heading', { name })).toBeVisible();
    await logFirstSet(page);
    if (name === 'Romanian deadlift') {
      await page.getByRole('button', { name: 'Change workout' }).click();
      await expect(choice(page, /Shoulders/)).toContainText('Swap');
      await page.keyboard.press('Escape');
    }
    await page.getByRole('button', { name: 'Next' }).click();
  }
  await page.getByRole('button', { name: 'Change workout' }).click();
  await choice(page, /Shoulders/).click();
  await expect(sheet(page)).toContainText('Your week stays as planned.');
  await choice(page, 'Start this workout').click();
  await choice(page, 'Save it and change').click();
  await expect(
    page.getByRole('heading', { name: 'Overhead press' }),
  ).toBeVisible();
  await expect.poll(() => server.uploads.length).toBe(1);
  expect(server.swaps).toEqual([]);
});

test('a failed change leaves the running workout alone', async ({ page }) => {
  const server = await open(page);
  await page.getByRole('button', { name: 'Start workout' }).click();
  await logFirstSet(page);
  const before = await draftOf(page);
  server.conflict = true;
  await page.getByRole('button', { name: 'Change workout' }).click();
  await choice(page, /Shoulders/).click();
  await choice(page, 'Start this workout').click();
  await choice(page, 'Discard and change').click();
  await expect(sheet(page).getByRole('alert')).toContainText(
    'Your schedule changed.',
  );
  expect((await draftOf(page))[0].sections).toEqual(before[0].sections);
  await sheet(page).getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('button', { name: 'Unlog set 1' })).toBeVisible();
});

test('Plan offers any workout for today', async ({ page }) => {
  await open(page, { at: '/plan' });
  await page.getByRole('button', { name: /^Thursday Shoulders/ }).click();
  await page.getByRole('button', { name: 'Use this workout today' }).click();
  await expect(
    sheet(page).getByRole('heading', { name: 'Shoulders & core' }),
  ).toBeVisible();
  await expect(sheet(page)).toContainText('Swap: Legs moves to Thursday.');
  await choice(page, 'Start this workout').click();
  await expect(page).toHaveURL(/\/workout$/);
  expect((await draftOf(page))[0].sourceDayId).toBe('shoulders');
});

test('a rest day moves a workout online and adds an extra session offline', async ({
  page,
}) => {
  // Move the last workout to Friday, so Thursday is a rest day.
  const server = await open(page, { date: '2027-01-07' });
  server.week.days[3].weekday = 'FRIDAY';
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Rest day' })).toBeVisible();
  await tapStart(page);
  await expect(sheet(page)).toContainText('Nothing is planned for today.');
  await expect(choice(page, /Shoulders/)).toContainText(
    'Moves from Fri to today',
  );
  await page.keyboard.press('Escape');
  await goOffline(page);
  await tapStart(page);
  await choice(page, /Shoulders/).click();
  await expect(sheet(page)).toContainText('Extra session.');
  await choice(page, 'Start this workout').click();
  await expect(page).toHaveURL(/\/workout$/);
  await page.context().setOffline(false);
  await page.getByRole('button', { name: 'Discard workout' }).click();
  await sheet(page)
    .getByRole('button', { name: 'Discard', exact: true })
    .click();
  await expect(page.getByText('Offline mode')).toHaveCount(0, {
    timeout: 15000,
  });
  expect(server.swaps).toEqual([]);
  await tapStart(page);
  await choice(page, /Shoulders/).click();
  await expect(sheet(page)).toContainText('moves from Friday to today.');
  await choice(page, 'Start this workout').click();
  await expect(page).toHaveURL(/\/workout$/);
  expect(server.swaps).toMatchObject([
    { from: 'FRIDAY', to: 'THURSDAY', targetDayId: null },
  ]);
});

test('the Start sheet says when the week cannot load and tries again', async ({
  page,
}) => {
  await open(page, { at: '/profile' });
  let down = true;
  await page.route('**/api/plans/active/week?schedule=true', (route) =>
    down
      ? route.fulfill({
          status: 500,
          json: { success: false, error: { message: 'Down' } },
        })
      : route.fallback(),
  );
  await tapStart(page);
  await expect(sheet(page)).toContainText('Could not load your week.');
  await expect(choice(page, 'Start workout')).toHaveCount(0);
  down = false;
  await choice(page, 'Try again').click();
  await expect(choice(page, 'Start workout')).toBeEnabled();
});

test('the Start sheet explains a missing plan and fits small phones', async ({
  page,
}) => {
  await open(page);
  await page.setViewportSize({ width: 320, height: 568 });
  await tapStart(page);
  await choice(page, 'Change workout').click();
  await choice(page, /Shoulders/).scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  for (const button of await sheet(page).getByRole('button').all())
    expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Escape');
  await page.route('**/api/plans/active/week?schedule=true', (route) =>
    route.fulfill({
      status: 404,
      json: { success: false, error: { message: 'None' } },
    }),
  );
  await tapStart(page);
  await expect(sheet(page)).toContainText('You have no active plan yet.');
  await expect(
    sheet(page).getByRole('link', { name: 'Set up a plan' }),
  ).toBeVisible();
});

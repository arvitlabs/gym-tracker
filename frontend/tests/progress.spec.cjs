const { test, expect } = require('@playwright/test');
const { mockReads, progress } = require('./support/reads.cjs');
/* global document */

test.use({ timezoneId: 'UTC' });

const entry = (n, change = {}) => ({
  id: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`,
  focus: 'Workout ' + n,
  location: 'GYM',
  startedAt: new Date(Date.UTC(2027, 0, 20 - n, 18)).toISOString(),
  timeZone: 'Asia/Kolkata',
  durationSeconds: 2900,
  mainExercises: 5,
  completed: 5,
  targetsHit: 5,
  ...change,
});

async function openProgress(page, reply) {
  await page.clock.setFixedTime(new Date('2027-01-20T12:00:00Z'));
  await page.route('**/api/accounts/*', (route) =>
    route.fulfill({
      json: {
        success: true,
        data: {
          userId: 'progress-account',
          name: 'Alex',
          destination: '/home',
          accessToken: 'test-access',
        },
      },
    }),
  );
  await mockReads(page);
  await page.route(/\/api\/workouts(\?|$)/, (route) =>
    route.fulfill(reply(new URL(route.request().url()).searchParams)),
  );
  await page.goto('/progress');
}
const ok = (workouts, next = null) => ({
  json: { success: true, data: { workouts, next } },
});
const rows = (page) =>
  page.getByRole('region', { name: 'History' }).getByRole('listitem');

test('history shows recorded dates and results, and loads older pages once', async ({
  page,
}) => {
  const first = [
    // 18:00 UTC on Tuesday is still Tuesday in India, 20:00 is Wednesday.
    entry(1, { startedAt: '2027-01-19T20:00:00.000Z', focus: 'Legs' }),
    entry(2, { targetsHit: 3, focus: 'Back' }),
    entry(3, { completed: 3, targetsHit: 3, focus: 'Chest and shoulders' }),
  ];
  let fail = true;
  const asked = [];
  await openProgress(page, (params) => {
    const before = params.get('before');
    if (!before) return ok(first, first[2].id);
    asked.push(before);
    if (fail) return { status: 503, json: { success: false } };
    return ok([entry(20, { startedAt: '2026-12-31T10:00:00.000Z' })]);
  });
  await expect(rows(page)).toHaveCount(3);
  await expect(rows(page).nth(0)).toContainText(/Wed.*20/);
  await expect(rows(page).nth(0)).toContainText('48 min · 5/5 main');
  await expect(rows(page).nth(0)).toContainText(/all hit/i);
  await expect(rows(page).nth(1)).toContainText('3/5 hit');
  await expect(rows(page).nth(2)).toContainText(/ended early/i);
  await page.getByRole('button', { name: 'Show older workouts' }).click();
  await expect(page.getByText('Could not load older workouts.')).toBeVisible();
  await expect(rows(page)).toHaveCount(3);
  fail = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(rows(page)).toHaveCount(4);
  await expect(rows(page).nth(3)).toContainText('2026');
  await expect(
    page.getByRole('button', { name: 'Show older workouts' }),
  ).toHaveCount(0);
  expect(asked).toEqual([first[2].id, first[2].id]);
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});

test('empty, failed and offline history each explain what to do', async ({
  page,
  context,
}) => {
  let reply = { status: 503, json: { success: false } };
  await openProgress(page, () => reply);
  await expect(page.getByRole('alert')).toContainText('Could not load');
  await expect(page.getByText('No workouts yet')).toHaveCount(0);
  reply = ok([]);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('No workouts yet')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to Today' })).toBeVisible();
  await context.setOffline(true);
  await expect(page.getByText(/Connect to see your history/)).toBeVisible();
  await expect(page.getByText('No workouts yet')).toHaveCount(0);
  reply = ok([entry(1)]);
  await context.setOffline(false);
  await expect(rows(page)).toHaveCount(1);
});

test('progress shows the week, the month and last week', async ({ page }) => {
  await mockReads(page);
  let answer = {
    ...progress,
    // Wednesday, January 20. The 11th to 15th were last week.
    days: ['2027-01-04', '2027-01-11', '2027-01-12', '2027-01-15'].concat([
      '2027-01-18',
      '2027-01-19',
    ]),
    lastWeekTarget: 5,
  };
  await openProgress(page, () => ok([]));
  await page.route(/\/api\/workouts\/progress\?/, (route) => {
    const query = new URL(route.request().url()).searchParams;
    expect(query.get('today')).toBe('2027-01-20');
    expect(query.get('timeZone')).toBe('UTC');
    return answer
      ? route.fulfill({ json: { success: true, data: answer } })
      : route.fulfill({ status: 503, json: { success: false } });
  });
  await page.reload();
  const week = page.getByRole('region', { name: 'This week' });
  await expect(week).toContainText('2of 5 workout days this week');
  await expect(week).toContainText('You trained 3 of 5 days last week.');
  await expect(week).toContainText(
    '3 more workout days this week get you to your goal.',
  );
  const month = page.getByRole('region', { name: 'This month' });
  await expect(month).toContainText('6workout days in January');
  await expect(month).toContainText('Goal 20');
  await expect(
    month.getByRole('img', {
      name: 'Workout days this month: 4, 11, 12, 15, 18, 19',
    }),
  ).toBeVisible();
  // A goal that no longer fits in the week is not counted down.
  answer = { ...answer, days: ['2027-01-18'] };
  await page.reload();
  await expect(week).toContainText('1of 5');
  await expect(week).toContainText('4 more workout days');
  answer = { ...answer, days: [], weekTarget: 6 };
  await page.reload();
  await expect(week).toContainText('0of 6');
  await expect(week).not.toContainText(/more workout|last week/);
  answer = null;
  await page.reload();
  await expect(page.getByText(/Could not load your progress/)).toBeVisible();
});

test('a past workout compares each set with the target in words', async ({
  page,
}) => {
  const id = entry(1).id;
  const set = (position, actualReps, actualWeightKg) => ({
    id: 'set-' + position,
    position,
    actualReps,
    actualWeightKg,
    doneAt: actualReps ? '2027-01-19T18:30:00.000Z' : null,
  });
  const press = {
    id: 'press',
    nameSnapshot: 'Machine chest press',
    muscleSnapshot: [],
    loggingMethod: 'REPS_WEIGHT',
    targetSnapshot: { sets: 4, reps: 10, weightKg: '40' },
    doneAt: null,
    sets: [
      set(1, 10, '40'),
      set(2, 11, '42.5'),
      set(3, 8, '40'),
      set(4, null, null),
    ],
  };
  const done = (name, doneAt) => ({
    ...press,
    id: name,
    nameSnapshot: name,
    loggingMethod: 'DONE_ONLY',
    targetSnapshot: { reps: 10 },
    doneAt,
    sets: [],
  });
  let reply = {
    json: {
      success: true,
      data: {
        ...entry(1),
        focus: 'Chest',
        sections: [
          {
            name: 'WARMUP',
            items: [
              done('Cat-cow', '2027-01-19T18:05:00.000Z'),
              done('Bridge', null),
            ],
          },
          { name: 'MAIN', items: [press] },
        ],
      },
    },
  };
  await openProgress(page, () => ok([entry(1)]));
  await page.route('**/api/workouts/' + id, (route) => route.fulfill(reply));
  await rows(page).getByRole('link').click();
  await expect(
    page.getByRole('heading', { name: 'Chest', exact: true }),
  ).toBeVisible();
  await expect(page.getByText('Below target')).toBeVisible();
  await expect(page.getByText('Your target 4 × 10 reps @ 40 kg')).toBeVisible();
  const sets = page
    .getByRole('region', { name: 'Main' })
    .getByRole('listitem')
    .filter({ hasText: /^Set/ });
  await expect(sets).toHaveText([
    /40 × 10on target/,
    /42\.5 × 11\+2\.5 kg, \+1 rep/,
    /40 × 8−2 reps/,
    /–not logged/,
  ]);
  await expect(page.getByText('Cat-cow, done')).toBeVisible();
  await expect(page.getByText('Bridge, not done')).toBeVisible();
  await expect(page.getByText('0/1', { exact: true })).toBeVisible();
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  reply = { status: 404, json: { success: false, error: { message: 'x' } } };
  await page.reload();
  await expect(page.getByText('We couldn’t find this workout.')).toBeVisible();
  await page.getByRole('link', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/\/progress$/);
});

test('new screens show keyboard focus and tappable controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.route('**/api/plans/active/week?schedule=true', (route) =>
    route.fulfill({
      json: { success: true, data: { planId: 'plan', version: 1, days: [] } },
    }),
  );
  await openProgress(page, () => ok([entry(1), entry(2)], 'more'));
  await rows(page).first().waitFor();
  const problems = [];
  for (const path of ['/progress', '/profile', '/home']) {
    await page.goto(path);
    await page.getByRole('navigation', { name: 'Main' }).waitFor();
    await page.waitForLoadState('networkidle');
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(160);
      const control = await page.evaluate(() => {
        const element = document.activeElement;
        if (!element || element === document.body) return null;
        const style = globalThis.getComputedStyle(element);
        return {
          name: element.getAttribute('aria-label') ?? element.textContent,
          height: element.getBoundingClientRect().height,
          focus:
            (style.outlineStyle !== 'none' && style.outlineWidth !== '0px') ||
            style.boxShadow !== 'none',
        };
      });
      if (control && (!control.focus || control.height < 40))
        problems.push({ path, ...control });
    }
  }
  expect(problems).toEqual([]);
});

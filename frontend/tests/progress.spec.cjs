const { test, expect } = require('@playwright/test');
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
  await page.route('**/api/workouts**', (route) =>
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

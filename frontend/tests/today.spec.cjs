const { test, expect } = require('@playwright/test');
/* global document, window */

test.use({ timezoneId: 'UTC' });

const account = {
  success: true,
  data: {
    userId: 'today-account',
    name: 'Alex',
    destination: '/home',
    accessToken: 'test-access',
  },
};

async function openToday(page, reply) {
  await page.clock.setFixedTime(new Date('2027-01-04T12:00:00Z'));
  await page.route('**/api/accounts/*', (route) =>
    route.fulfill({ json: account }),
  );
  await page.route('**/api/plans/active/week?schedule=true', (route) =>
    route.fulfill(reply()),
  );
  await page.goto('/home');
}

const week = {
  planId: 'active-plan',
  version: 1,
  days: [
    {
      id: 'day-1',
      weekday: 'MONDAY',
      position: 1,
      focus: 'Chest & abs',
      sections: [
        {
          id: 'warm-up',
          name: 'WARMUP',
          items: [{ id: 'cue-1', cue: 'Move gently' }],
        },
        {
          id: 'main',
          name: 'MAIN',
          items: [
            {
              id: 'press-slot',
              exercise: {
                id: 'press',
                name: 'Machine chest press',
                targetType: 'WEIGHT_REPS',
              },
              dose: { targetSets: [{ reps: 10, weightKg: '12.5' }] },
            },
          ],
        },
        {
          id: 'cool-down',
          name: 'COOLDOWN',
          items: [{ id: 'cue-2', cue: 'Stretch gently' }],
        },
      ],
    },
  ],
};

test('Today shows the current resolved workout and rest-day walking only', async ({
  page,
}) => {
  await openToday(page, () => ({ json: { success: true, data: week } }));
  await expect(
    page.getByRole('heading', { name: 'Chest & abs' }),
  ).toBeVisible();
  await expect(page.getByText('Machine chest press')).toBeVisible();
  await expect(page.getByText('10 reps @ 12.5 kg')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Warm-up' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cool-down' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Start workout' }),
  ).toBeDisabled();
  await expect(page.getByText('Your offline moves are synced.')).toHaveCount(0);
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await expect(
      page.getByRole('heading', { name: 'Chest & abs' }),
    ).toBeVisible();
  }
  await page.clock.setFixedTime(new Date('2027-01-05T12:00:00Z'));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.getByRole('heading', { name: 'Rest day' })).toBeVisible();
  await expect(page.getByText(/easy walk/i)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start workout' })).toHaveCount(
    0,
  );
});

test('Today separates missing plan from failed read and offers retry', async ({
  page,
}) => {
  let attempts = 0;
  await openToday(page, () => {
    attempts++;
    return attempts === 1
      ? {
          status: 503,
          json: { success: false, error: { message: 'Unavailable' } },
        }
      : {
          status: 404,
          json: { success: false, error: { message: 'No active plan' } },
        };
  });
  await expect(page.getByRole('alert')).toContainText(
    'Could not load today’s plan',
  );
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('You have no active plan yet.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Set up a plan' })).toBeVisible();
});

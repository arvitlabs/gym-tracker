const { test, expect } = require('@playwright/test');
const { mockReads, profile } = require('./support/reads.cjs');
/* global document */

test('profile edits are checked, kept after a failure and saved', async ({
  page,
  context,
}) => {
  await mockReads(page);
  await page.route('**/api/accounts/*', (route) =>
    route.fulfill({
      json: {
        success: true,
        data: {
          userId: 'profile-account',
          name: 'Alex',
          destination: '/home',
          accessToken: 'test-access',
        },
      },
    }),
  );
  const sent = [];
  let fail = true;
  let saved = profile;
  await page.route(/\/api\/profile$/, (route) => {
    if (route.request().method() === 'POST') {
      sent.push(route.request().postDataJSON());
      if (fail) return route.fulfill({ status: 503, json: { success: false } });
      saved = { ...saved, ...sent.at(-1) };
    }
    return route.fulfill({ json: { success: true, data: saved } });
  });
  await page.goto('/profile');
  await expect(page.getByText('Gym 5-day split')).toBeVisible();
  const save = page.getByRole('button', { name: 'Save profile' });
  await expect(save).toBeDisabled();
  await expect(page.getByLabel('Height · cm')).toHaveValue('175');
  await page.getByLabel('Weight · kg').fill('70.123');
  await save.click();
  await expect(page.getByText(/Enter your weight as/)).toBeVisible();
  await expect(page.getByLabel('Weight · kg')).toBeFocused();
  expect(sent).toHaveLength(0);
  await page.getByLabel('Weight · kg').fill('71.5');
  await page.getByRole('button', { name: 'General fitness' }).click();
  await page.getByRole('button', { name: 'Intermediate' }).click();
  await save.click();
  await expect(page.getByRole('alert')).toContainText('still here');
  await expect(page.getByLabel('Weight · kg')).toHaveValue('71.5');
  fail = false;
  await save.click();
  await expect(page.getByText('Profile saved.').first()).toBeVisible();
  await expect(save).toBeDisabled();
  expect(sent.at(-1)).toEqual({
    heightCm: 175,
    weightKg: 71.5,
    age: 27,
    goal: 'GENERAL_FITNESS',
    experience: 'INTERMEDIATE',
  });
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Intermediate' }),
  ).toHaveAttribute('aria-pressed', 'true');
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  // Losing the connection keeps what was typed and still allows signing out.
  await page.getByLabel('Age').fill('28');
  await context.setOffline(true);
  await expect(page.getByText('Connect to save changes.')).toBeVisible();
  await expect(page.getByLabel('Age')).toBeDisabled();
  await context.setOffline(false);
  await expect(page.getByLabel('Age')).toHaveValue('28');
  await expect(save).toBeEnabled();
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/log-in$/);
});

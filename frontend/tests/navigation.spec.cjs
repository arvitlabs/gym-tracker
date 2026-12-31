const { test, expect } = require('@playwright/test');
const { mockReads } = require('./support/reads.cjs');

test.beforeEach(({ page }) => mockReads(page));

function account(destination = '/home') {
  return {
    success: true,
    data: {
      userId: 'account-a',
      name: 'Alex',
      destination,
      accessToken: 'test-access',
    },
  };
}

test('protected links resume after login and tabs share one layout until sign-out', async ({
  page,
}) => {
  let signedIn = false;
  let reads = 0;
  await page.route('**/api/accounts/*', (route) => {
    const url = route.request().url();
    if (url.endsWith('/login')) signedIn = true;
    if (url.endsWith('/logout')) signedIn = false;
    return route.fulfill({
      status: signedIn || url.endsWith('/logout') ? 200 : 401,
      json: account(),
    });
  });
  await page.route('**/api/plans/active/week?schedule=true', (route) => {
    reads++;
    return route.fulfill({
      json: { success: true, data: { planId: 'test', version: 1, days: [] } },
    });
  });
  await page.goto('/plan?view=week');
  await expect(page).toHaveURL(/\/log-in$/);
  const bar = page.getByRole('navigation', { name: 'Main' });
  await expect(bar).toHaveCount(0);
  await page.locator('input[type=tel]').first().fill('+919876543210');
  await page.locator('input[type=password]').fill('example12345');
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/plan\?view=week$/);
  await expect(bar.getByText('Plan')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByText(/no active plan/i)).toBeVisible();
  expect(reads).toBe(1);
  await page.reload();
  await expect(page.getByText(/no active plan/i)).toBeVisible();
  const retained = await bar.elementHandle();
  await bar.getByText('Profile').click();
  await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible();
  expect(await retained.evaluate((n) => n.isConnected)).toBe(true);
  await page.goBack();
  await expect(page.getByText(/no active plan/i)).toBeVisible();
  await bar.getByText('Today').click();
  await bar.getByText('Profile').click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/log-in$/);
  await page.goBack();
  await expect(bar).toHaveCount(0);
});

test('session outage allows retry and incomplete setup stays outside tabs', async ({
  page,
}) => {
  await page.route('**/api/accounts/refresh', (r) =>
    r.fulfill({ json: account('/onboarding') }),
  );
  await page.route(
    '**/api/accounts/refresh',
    (r) => r.fulfill({ status: 503 }),
    { times: 1 },
  );
  await page.goto('/profile');
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'About you' })).toBeVisible();
});

test('week retries once on expired access and redirects when refresh is rejected', async ({
  page,
}) => {
  let refreshes = 0;
  let requests = 0;
  await page.route('**/api/accounts/refresh', (r) => {
    refreshes++;
    return r.fulfill({ status: refreshes > 2 ? 401 : 200, json: account() });
  });
  await page.route('**/api/plans/active/week?schedule=true', (r) => {
    requests++;
    return r.fulfill({
      status: requests === 2 ? 200 : 401,
      json: { success: true, data: { planId: 'test', version: 1, days: [] } },
    });
  });
  await page.goto('/plan');
  await expect(page.getByText(/no active plan/i)).toBeVisible();
  expect(requests).toBe(2);
  expect(refreshes).toBe(2);
  await page.reload();
  await expect(page).toHaveURL(/\/log-in$/);
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
});

test('onboarding keeps answers in the shared page layout and opens Today after plan result', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  let destination = '/onboarding';
  await page.route('**/api/accounts/*', (r) =>
    r.fulfill({ json: account(destination) }),
  );
  await page.route('**/api/plans/active/week?schedule=true', (r) =>
    r.fulfill({
      json: { success: true, data: { planId: 'plan', version: 1, days: [] } },
    }),
  );
  await page.route('**/api/onboarding/plan', (r) => {
    destination = '/home';
    return r.fulfill({
      json: {
        success: true,
        data: {
          id: 'plan',
          days: [
            {
              weekday: 'MONDAY',
              position: 1,
              focus: 'Chest + Abs',
              exerciseCount: 5,
            },
          ],
        },
      },
    });
  });
  await page.goto('/');
  await expect(page).toHaveURL(/\/onboarding$/);
  const header = await page.getByRole('banner').elementHandle();
  const nav = page.getByRole('navigation', { name: 'Main' });
  for (const [index, value] of ['170', '65', '25'].entries())
    await page.locator('input').nth(index).fill(value);
  const click = async (name) =>
    page.getByRole('button', { name }).first().click();
  await click(/^Male$/);
  await click(/Build muscle/);
  await click(/Next/);
  await page.getByRole('link', { name: 'Back', exact: true }).click();
  await expect(page.locator('input').first()).toHaveValue('170');
  for (const choice of [/Next/, /Beginner/, /Gym/, /5 days/, /Next/, /Skip/])
    await click(choice);
  await expect(nav).toHaveCount(0);
  await click(/Generate my plan/);
  await expect(page.getByText('Chest + Abs')).toBeVisible();
  expect(await header.evaluate((n) => n.isConnected)).toBe(true);
  await expect(nav).toHaveCount(0);
  await click(/Looks good/);
  await expect(nav).toBeVisible();
  await expect(page).toHaveURL(/\/home$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/home$/);
  await expect(nav).toBeVisible();
});

test('a late refresh cannot replace the next login after another tab signs out', async ({
  page,
  context,
}) => {
  // Pause between receiving the response headers and accepting the parsed token.
  await page.addInitScript(() => {
    const readJson = Response.prototype.json;
    Response.prototype.json = async function () {
      const body = await readJson.call(this);
      if (this.url.endsWith('/accounts/refresh')) {
        await new Promise((resolve) => {
          globalThis.finishRefresh = resolve;
        });
      }
      return body;
    };
  });
  const previous = account();
  previous.data.accessToken = 'previous';
  await page.route('**/api/accounts/refresh', (r) =>
    r.fulfill({ json: previous }),
  );
  await page.route('**/api/accounts/login', (r) =>
    r.fulfill({ json: account() }),
  );
  await page.route('**/api/accounts/me', (r) => r.fulfill({ json: account() }));
  await page.goto('/profile');
  await page.waitForFunction(() => !!globalThis.finishRefresh);
  const other = await context.newPage();
  await other.goto('/log-in');
  await other.getByRole('button', { name: 'Log in', exact: true }).waitFor();
  await other.evaluate(() =>
    localStorage.setItem('gym-tracker-signed-out', '1'),
  );
  await expect(page).toHaveURL(/\/log-in$/);
  await page.locator('input[type=tel]').first().fill('+919876543210');
  await page.locator('input[type=password]').fill('example12345');
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await page.evaluate(() => globalThis.finishRefresh());
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  const request = page.waitForRequest('**/api/plans/active/week?schedule=true');
  await page.route('**/api/plans/active/week?schedule=true', (r) =>
    r.fulfill({
      json: { success: true, data: { planId: 'test', version: 1, days: [] } },
    }),
  );
  await page.getByRole('link', { name: 'Plan', exact: true }).click();
  expect((await request).headers().authorization).toBe('Bearer test-access');
});

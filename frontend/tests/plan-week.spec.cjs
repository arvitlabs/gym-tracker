const { test, expect } = require('@playwright/test');

const weekPath = '**/api/plans/active/week?schedule=true';
const swapPath = '**/api/plans/active/week/swap';
async function setup(page) {
  const schedule = {
    planId: 'plan',
    version: 1,
    days: [
      {
        id: 'chest',
        weekday: 'MONDAY',
        position: 1,
        focus: 'Chest',
        sections: [],
      },
      {
        id: 'back',
        weekday: 'TUESDAY',
        position: 2,
        focus: 'Back',
        sections: [],
      },
    ],
  };
  await page.route('**/api/accounts/*', (r) =>
    r.fulfill({
      json: {
        success: true,
        data: {
          userId: 'account-a',
          name: 'Tester',
          accessToken: 'mock',
          destination: '/home',
        },
      },
    }),
  );
  await page.route(weekPath, (r) =>
    r.fulfill({ json: { success: true, data: schedule } }),
  );
  await page.goto('/plan');
  await expect(
    page.getByRole('button', { name: /Monday Chest/ }),
  ).toBeVisible();
  return schedule;
}
const handle = (page, day) =>
  page.getByRole('button', { name: 'Move ' + day, exact: true });
const choose = async (page, from, to) => {
  await handle(page, from).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: new RegExp(to) })
    .click();
};

test('drag swaps only two workouts and keyboard moves one to rest', async ({
  page,
}) => {
  const week = await setup(page);
  const requests = [];
  await page.route(swapPath, async (r) => {
    const data = r.request().postDataJSON();
    requests.push(data);
    for (const day of week.days) {
      if (day.id === data.dayId) day.weekday = data.to;
      else if (day.id === data.targetDayId) day.weekday = data.from;
    }
    week.version++;
    await r.fulfill({
      json: { success: true, data: { version: week.version } },
    });
  });
  await handle(page, 'Monday').dragTo(handle(page, 'Tuesday'));
  await expect(page.getByRole('button', { name: /Monday Back/ })).toBeVisible();
  expect(requests[0]).toMatchObject({
    from: 'MONDAY',
    to: 'TUESDAY',
    dayId: 'chest',
    targetDayId: 'back',
    version: 1,
  });
  await handle(page, 'Tuesday').focus();
  await page.keyboard.press('Enter');
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Sunday/ })
    .press('Enter');
  await expect(
    page.getByRole('button', { name: /Sunday Chest/ }),
  ).toBeVisible();
  expect(requests[1]).toMatchObject({
    from: 'TUESDAY',
    to: 'SUNDAY',
    dayId: 'chest',
    targetDayId: null,
    version: 2,
  });
  await page.reload();
  await expect(
    page.getByRole('button', { name: /Sunday Chest/ }),
  ).toBeVisible();
});

test('conflict keeps the visible week locked until refresh succeeds', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 690 });
  const week = await setup(page);
  let writes = 0;
  await page.route(swapPath, async (r) => {
    writes++;
    week.version = 2;
    week.days[0].weekday = 'SATURDAY';
    await page.route(weekPath, (x) => x.abort(), { times: 1 });
    await r.fulfill({
      status: 409,
      json: { success: false, error: { message: 'Schedule changed' } },
    });
  });
  await choose(page, 'Monday', 'Thursday');
  await expect(page.getByText(/another device/)).toBeVisible();
  await expect(
    page.getByRole('button', { name: /Monday Chest/ }),
  ).toBeVisible();
  await expect(handle(page, 'Monday')).toBeDisabled();
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(
    page.getByRole('button', { name: /Saturday Chest/ }),
  ).toBeVisible();
  await expect(handle(page, 'Monday')).toBeEnabled();
  expect(writes).toBe(1);
});

test('lost response reuses the same request ID and payload', async ({
  page,
}) => {
  const week = await setup(page);
  const requests = [];
  await page.route(swapPath, (r) => {
    requests.push(r.request().postDataJSON());
    week.days[0].weekday = 'SUNDAY';
    week.version = 2;
    if (requests.length === 1) return r.abort();
    return r.fulfill({ json: { success: true, data: { version: 2 } } });
  });
  await choose(page, 'Monday', 'Sunday');
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(
    page.getByRole('button', { name: /Sunday Chest/ }),
  ).toBeVisible();
  expect(requests).toHaveLength(2);
  expect(requests[0].requestId).toBeTruthy();
  expect(requests[1]).toEqual(requests[0]);
});

test('offline moves sync in version order on reconnect', async ({
  page,
  context,
}) => {
  const week = await setup(page);
  const writes = [];
  await page.route(swapPath, async (route) => {
    const request = route.request().postDataJSON();
    writes.push(request);
    for (const day of week.days) {
      if (day.id === request.dayId) day.weekday = request.to;
      if (day.id === request.targetDayId) day.weekday = request.from;
    }
    week.version++;
    await route.fulfill({
      json: { success: true, data: { version: week.version } },
    });
  });
  await context.setOffline(true);
  await expect(page.getByText(/Offline · Saved week/)).toBeVisible();
  await expect(handle(page, 'Sunday')).toBeDisabled();
  await choose(page, 'Monday', 'Tuesday');
  await expect(page.getByText(/Pending sync \(1\)/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Monday Back/ })).toBeVisible();
  await choose(page, 'Monday', 'Tuesday');
  await expect(page.getByText(/Pending sync \(2\)/)).toBeVisible();
  expect(writes).toHaveLength(0);
  await context.setOffline(false);
  await expect(page.getByText(/Pending sync/)).toHaveCount(0);
  expect(writes.map((r) => r.version)).toEqual([1, 2]);
  expect(new Set(writes.map((r) => r.requestId)).size).toBe(2);
  await expect(
    page.getByRole('button', { name: /Monday Chest/ }),
  ).toBeVisible();
});

test('stale offline swap refreshes the server week without applying it again', async ({
  page,
  context,
}) => {
  const week = await setup(page);
  let writes = 0;
  await page.route(swapPath, (r) => {
    writes++;
    week.version++;
    week.days[0].weekday = 'SUNDAY';
    return r.fulfill({
      status: 409,
      json: { success: false, error: { message: 'Stale week' } },
    });
  });
  await context.setOffline(true);
  await choose(page, 'Monday', 'Tuesday');
  await expect(page.getByText(/Pending sync/)).toBeVisible();
  await context.setOffline(false);
  await expect(
    page.getByRole('button', { name: /Sunday Chest/ }),
  ).toBeVisible();
  await expect(
    page.getByText(/Offline changes could not be applied/),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('button', { name: /Sunday Chest/ }),
  ).toBeVisible();
  expect(writes).toBe(1);
});

test('a second account cannot replay pending moves from the first account', async ({
  page,
  context,
}) => {
  await setup(page);
  const writes = [];
  await page.route(swapPath, (route) => {
    writes.push(route.request().postDataJSON());
    return route.fulfill({ json: { success: true, data: { version: 2 } } });
  });
  await context.setOffline(true);
  await choose(page, 'Monday', 'Tuesday');
  await expect(page.getByText(/Pending sync/)).toBeVisible();
  await page.getByRole('link', { name: /Profile/ }).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/log-in/);
  await context.setOffline(false);

  async function login(userId) {
    await page.route('**/api/accounts/*', (r) =>
      r.fulfill({
        json: {
          success: true,
          data: {
            userId,
            name: 'Tester',
            accessToken: 'mock',
            destination: '/home',
          },
        },
      }),
    );
    await page.locator('input[type=tel]').first().fill('+919876543210');
    await page.locator('input[type=password]').fill('example12345');
    await page.getByRole('button', { name: 'Log in', exact: true }).click();
    await page.getByRole('link', { name: 'Plan', exact: true }).click();
    await expect(
      page.getByRole('button', { name: /Monday Chest/ }),
    ).toBeVisible();
  }
  await login('account-b');
  expect(writes).toHaveLength(0);
  await page.getByRole('link', { name: /Profile/ }).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/log-in/);
  await login('account-a');
  await expect.poll(() => writes.length).toBe(1);
});

test('reorders exercises within a section and keeps the saved order on reload', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  const week = await setup(page);
  const exercise = (id, name) => ({
    id,
    exercise: { id, name, instructions: [], commonMistakes: [] },
    dose: null,
    stage: null,
  });
  week.days[0].sections = [
    {
      id: 'section',
      name: 'MAIN',
      items: [exercise('press', 'Chest Press'), exercise('fly', 'Pec Fly')],
    },
  ];
  await page.reload();
  await page.getByRole('button', { name: /Monday Chest/ }).click();
  const request = page.waitForRequest('**/api/plans/active/week/reorder');
  await page.route('**/api/plans/active/week/reorder', (route) => {
    const body = route.request().postDataJSON();
    const section = week.days[0].sections[0];
    section.items.sort(
      (a, b) => body.itemIds.indexOf(a.id) - body.itemIds.indexOf(b.id),
    );
    week.version++;
    return route.fulfill({
      json: { success: true, data: { version: week.version } },
    });
  });
  await page.getByRole('button', { name: 'Move Chest Press' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Pec Fly' })
    .click();
  expect((await request).postDataJSON()).toMatchObject({
    dayId: 'chest',
    sectionId: 'section',
    itemIds: ['fly', 'press'],
  });
  await expect(page.getByText('Exercise order saved.')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: /Monday Chest/ }).click();
  await expect(page.locator('[data-item-id]').first()).toHaveAttribute(
    'data-item-id',
    'fly',
  );
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(
        () =>
          globalThis.document.documentElement.scrollWidth <=
          globalThis.innerWidth,
      ),
    ).toBe(true);
  }
  await page
    .getByRole('button', { name: 'Move Pec Fly' })
    .dragTo(page.getByRole('button', { name: 'Move Chest Press' }));
  await expect(page.locator('[data-item-id]').first()).toHaveAttribute(
    'data-item-id',
    'press',
  );
});

test('dragged weekday card follows the pointer and disappears on cancel', async ({
  page,
}) => {
  await setup(page);
  const handle = page.getByRole('button', { name: 'Move Monday', exact: true });
  const box = await handle.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 10, y + 20);
  const preview = page.locator('body > [aria-hidden="true"][inert]');
  await expect(preview).toBeVisible();
  const before = await preview.boundingBox();
  await page.mouse.move(x + 40, y + 60);
  const after = await preview.boundingBox();
  expect(after.x - before.x).toBeCloseTo(30, 0);
  expect(after.y - before.y).toBeCloseTo(40, 0);
  await page.keyboard.press('Escape');
  await expect(preview).toHaveCount(0);
  await page.mouse.up();
});

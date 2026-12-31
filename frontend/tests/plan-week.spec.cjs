const { test, expect } = require('@playwright/test');
const { mockReads } = require('./support/reads.cjs');

test.beforeEach(({ page }) => mockReads(page));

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
  await page.route('**/api/plans/active/items/*', (route) => {
    const id = route.request().url().split('/').pop();
    for (const day of schedule.days)
      for (const section of day.sections) {
        const item = section.items.find(
          (entry) => entry.id === id && entry.exercise,
        );
        if (item)
          return route.fulfill({
            json: {
              success: true,
              data: { ...item, focus: day.focus, section: section.name },
            },
          });
      }
    return route.fulfill({
      status: 404,
      json: { success: false, error: { message: 'Exercise not found.' } },
    });
  });
  // A Tuesday. The week opens on today's workout.
  await page.clock.setFixedTime(new Date('2027-01-05T12:00:00Z'));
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
    exercise: {
      id,
      name,
      instructions: [],
      commonMistakes: [],
      targets: [{ role: 'PRIMARY', muscle: 'Chest', part: 'Upper chest' }],
    },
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
  await page.getByRole('link', { name: 'Chest Press', exact: true }).click();
  await expect(page.getByText('Chest · Upper chest')).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Chest Press', exact: true }),
  ).toBeVisible();
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(
        () =>
          globalThis.document.documentElement.scrollWidth <=
          globalThis.innerWidth,
      ),
    ).toBe(true);
    if (width !== 1280)
      await page.screenshot({ path: '/tmp/gym-details-app-' + width + '.png' });
  }

  await page.getByRole('link', { name: 'Back', exact: true }).click();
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

test('reset asks for confirmation and loads the recommended plan', async ({
  page,
  context,
}) => {
  const week = await setup(page);
  let resets = 0;
  await page.route('**/api/plans/active/reset', (route) => {
    resets++;
    expect(route.request().postDataJSON()).toMatchObject({
      planId: 'plan',
      version: 1,
    });
    week.planId = 'replacement';
    week.days[0].focus = 'Recommended chest';
    return route.fulfill({ json: { success: true, data: { reset: true } } });
  });
  const button = page.getByRole('button', { name: 'Reset to recommended' });
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await button.click();
    const dialog = page.getByRole('dialog');
    const box = await dialog.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    await dialog.getByRole('button', { name: 'Cancel' }).click();
  }
  await button.click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Cancel' })
    .click();
  expect(resets).toBe(0);
  await button.click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Reset plan' })
    .click();
  await expect(
    page.getByRole('button', { name: /Monday Recommended chest/ }),
  ).toBeVisible();
  expect(resets).toBe(1);
  await context.setOffline(true);
  await expect(button).toBeDisabled();
});

test('exercise progression saves per-set targets and exercise stages use a separate confirmation', async ({
  page,
  context,
}) => {
  const week = await setup(page);
  const exercise = {
    id: 'exercise-1',
    name: 'Machine chest press',
    targetType: 'WEIGHT_REPS',
    instructions: [],
    commonMistakes: [],
  };
  week.days[0].sections = [
    {
      id: 'main',
      name: 'MAIN',
      items: [
        {
          id: 'press',
          exercise,
          dose: { sets: 3, repMin: 10 },
          stage: {
            position: 1,
            restSec: 120,
            effort: 'Controlled movement',
            notes: null,
          },
        },
      ],
    },
  ];
  let data = {
    exerciseId: exercise.id,
    name: exercise.name,
    targetType: 'WEIGHT_REPS',
    defaults: { sets: 3, reps: 10 },
    version: 0,
    currentTargetId: 'default',
    targets: [
      {
        id: 'default',
        sessionsToStay: 4,
        sessions: 0,
        sets: [{ reps: 10, weightKg: null }],
      },
    ],
    track: {
      id: 'chest-track',
      muscle: 'Middle chest',
      position: 1,
      stages: [
        {
          position: 1,
          name: exercise.name,
          exerciseId: exercise.id,
          sets: 3,
          repMin: 10,
          repMax: 12,
          timeSec: null,
          restSec: 120,
          effort: 'Controlled movement',
          notes: null,
          moveOn: { sessions: 2, weeks: 4 },
        },
        {
          position: 2,
          name: 'Flat dumbbell press',
          exerciseId: 'exercise-2',
          sets: 4,
          repMin: 8,
          repMax: 10,
          timeSec: null,
          restSec: 150,
          effort: 'Two reps left',
          notes: null,
          moveOn: null,
        },
      ],
    },
  };
  let saved;
  await page.route('**/api/plans/active/items/press/progression', (route) => {
    if (route.request().method() === 'POST') {
      saved = route.request().postDataJSON();
      data = {
        ...data,
        ...saved,
        version: data.version + 1,
        targets: saved.targets.map((target) => ({ ...target, sessions: 0 })),
      };
      return route.fulfill({ json: { success: true, data: { saved: true } } });
    }
    return route.fulfill({ json: { success: true, data } });
  });
  let advanced = 0;
  await page.route('**/api/plans/active/items/press/advance', (route) => {
    advanced++;
    exercise.name = 'Flat dumbbell press';
    exercise.id = 'exercise-2';
    return route.fulfill({ json: { success: true, data: { saved: true } } });
  });
  await page.reload();
  await page.getByRole('button', { name: /Monday Chest/ }).click();
  await page
    .getByRole('link', { name: 'Exercise progression for Machine chest press' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Machine chest press' }),
  ).toBeVisible();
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
  await page.setViewportSize({ width: 320, height: 844 });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel('Set 1 weight in kg').fill('12.5');
  await page.getByRole('button', { name: 'Add set', exact: true }).click();
  await page.getByLabel('Set 2 reps').fill('8');
  await page
    .getByRole('button', { name: 'Add next target', exact: true })
    .click();
  await expect(page.getByLabel('Set 1 weight in kg')).toHaveValue('12.5');
  await expect(page.getByLabel('Set 2 reps')).toHaveValue('8');
  // An unsaved target can be removed again.
  await page.getByRole('button', { name: 'Remove this target' }).click();
  await expect(page.getByText('Target 1 of 1')).toBeVisible();
  await page
    .getByRole('button', { name: 'Add next target', exact: true })
    .click();
  await page.getByRole('button', { name: 'More sessions' }).click();
  await page.getByLabel('Set 1 weight in kg').fill('15');
  await page
    .getByRole('button', { name: 'Save progression', exact: true })
    .click();
  await expect.poll(() => data.version).toBe(1);
  expect(saved.currentTargetId).toBe('default');
  expect(data.targets[1].sessions).toBe(0);
  expect(saved.targets).toHaveLength(2);
  expect(saved.targets[1].sessionsToStay).toBe(5);
  await expect(
    page.getByRole('button', { name: 'Remove this target' }),
  ).toHaveCount(0);
  data.targets[0].sessions = data.targets[0].sessionsToStay;
  await page.reload();
  await expect(
    page.getByText(
      'Session goal reached. Choose the next target when you are ready.',
    ),
  ).toBeVisible();
  expect(data.currentTargetId).toBe('default');
  await page
    .getByRole('button', { name: 'Use next target', exact: true })
    .click();
  expect(saved.currentTargetId).toBe('default');
  await page
    .getByRole('button', { name: 'Save progression', exact: true })
    .click();
  await expect(
    page.getByText('Exercise progression saved.', { exact: true }).last(),
  ).toBeVisible();
  expect(saved.targets[0].sets).toEqual([
    { reps: 10, weightKg: 12.5 },
    { reps: 8, weightKg: 12.5 },
  ]);
  expect(saved.currentTargetId).toBe(saved.targets[1].id);
  await page.reload();
  await expect(page.getByLabel('Set 1 weight in kg')).toHaveValue('15');
  await page.getByLabel('Set 1 weight in kg').fill('17.5');
  await context.setOffline(true);
  await expect(page.getByLabel('Set 1 weight in kg')).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Add next target', exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Save progression', exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByText(/Connect to the internet to edit progression/),
  ).toBeVisible();
  await context.setOffline(false);
  await expect(
    page.getByRole('button', { name: 'Save progression', exact: true }),
  ).toBeEnabled();
  await expect(page.getByLabel('Set 1 weight in kg')).toHaveValue('17.5');
  await page.getByRole('link', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/\/plan\/exercises\/press$/);
  await expect(
    page.getByText('4 sets · 8–10 reps · 150 s rest · Two reps left'),
  ).toBeVisible();
  await expect(page.getByText(/2 sessions in a row, after at/)).toBeVisible();
  await page
    .getByRole('button', { name: /Review next exercise stage/ })
    .click();
  await page.getByRole('button', { name: 'Keep current exercise' }).click();
  expect(advanced).toBe(0);
  await page
    .getByRole('button', { name: /Review next exercise stage/ })
    .click();
  await page
    .getByRole('button', { name: 'Use Flat dumbbell press', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Flat dumbbell press', exact: true }),
  ).toBeVisible();
  expect(advanced).toBe(1);
});

test('saved plan survives offline refresh and navigation, while progression stays online-only', async ({
  page,
  context,
}) => {
  const week = await setup(page);
  week.days[0].sections = [
    {
      id: 'main',
      name: 'MAIN',
      items: [
        {
          id: 'press',
          exercise: {
            id: 'exercise-1',
            name: 'Machine chest press',
            targetType: 'WEIGHT_REPS',
            instructions: ['Press smoothly.'],
            commonMistakes: [],
          },
          dose: { targetSets: [{ reps: 10, weightKg: '12.5' }] },
          stage: {
            position: 1,
            restSec: 120,
            effort: 'Controlled',
            notes: null,
          },
        },
      ],
    },
  ];
  await page.reload();
  await expect(
    page.getByRole('button', { name: /Monday Chest/ }),
  ).toBeVisible();
  let progressionRequests = 0;
  await page.route('**/api/plans/active/items/*/progression', (route) => {
    progressionRequests++;
    return route.abort();
  });
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(handle(page, 'Monday')).toBeEnabled();
  await choose(page, 'Monday', 'Tuesday');
  await expect(page.getByText(/Pending sync \(1\)/)).toBeVisible();
  for (const tab of ['Today', 'Profile', 'Today']) {
    await page.getByRole('link', { name: tab, exact: true }).click();
    await page.getByRole('link', { name: 'Plan', exact: true }).click();
    await expect(
      page.getByRole('button', { name: /Tuesday Chest/ }),
    ).toBeVisible();
    await expect(page.getByText(/Pending sync \(1\)/)).toBeVisible();
  }
  await page
    .getByRole('link', { name: /^Machine chest press/ })
    .first()
    .click();
  await expect(
    page.getByRole('heading', { name: 'Machine chest press', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('10 reps @ 12.5 kg', { exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: /Exercise progression/ }).click();
  await expect(
    page.getByText(/Connect to the internet to edit progression/),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Add next target', exact: true }),
  ).toHaveCount(0);
  expect(progressionRequests).toBe(0);
  await page.getByRole('link', { name: 'Plan', exact: true }).click();
  await expect(
    page.getByRole('button', { name: /Tuesday Chest/ }),
  ).toBeVisible();
  await expect(handle(page, 'Tuesday')).toBeEnabled();
});

test('a failed progression save keeps edits and explains itself beside Save', async ({
  page,
}) => {
  await setup(page);
  await page.route('**/api/plans/active/items/press/progression', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({
          status: 409,
          json: {
            success: false,
            error: { message: 'Your exercise changed.' },
          },
        })
      : route.fulfill({
          json: {
            success: true,
            data: {
              exerciseId: 'exercise-1',
              name: 'Machine chest press',
              targetType: 'WEIGHT_REPS',
              defaults: { sets: 3, reps: 10 },
              version: 1,
              currentTargetId: 'first',
              targets: [
                {
                  id: 'first',
                  sessionsToStay: 4,
                  sessions: 1,
                  sets: [
                    { reps: 10, weightKg: 40 },
                    { reps: 10, weightKg: 40 },
                    { reps: 8, weightKg: 45 },
                  ],
                },
              ],
              track: null,
            },
          },
        }),
  );
  await page.goto('/plan/exercises/press/progression');
  await expect(
    page.getByText('2 × 10 reps @ 40 kg + 8 reps @ 45 kg'),
  ).toBeVisible();
  await page.getByLabel('Set 1 weight in kg').fill('42.5');
  await page.getByRole('button', { name: 'Save progression' }).click();
  await expect(page.getByRole('alert')).toBeInViewport();
  await expect(page.getByLabel('Set 1 weight in kg')).toHaveValue('42.5');
  await page
    .getByRole('button', { name: 'Discard changes and reload' })
    .click();
  await expect(page.getByLabel('Set 1 weight in kg')).toHaveValue('40');
});

test('shared text sizes survive on buttons and the reset sheet', async ({
  page,
}) => {
  await setup(page);
  const size = (locator) =>
    locator.evaluate((el) => globalThis.getComputedStyle(el).fontSize);
  const nav = page.getByRole('navigation', { name: 'Main' });
  expect(await size(nav.getByRole('button', { name: 'Start' }))).toBe(
    await size(nav.getByRole('link', { name: 'Today' })),
  );
  await page.getByRole('button', { name: 'Reset to recommended' }).click();
  const dialog = page.getByRole('dialog');
  expect(
    parseFloat(await size(dialog.getByRole('button', { name: 'Cancel' }))),
  ).toBeGreaterThanOrEqual(16);
  expect(
    parseFloat(await size(dialog.getByRole('heading'))),
  ).toBeGreaterThanOrEqual(24);
});

const { test, expect } = require('@playwright/test');
const { goOffline, mockReads, mockWorkouts } = require('./support/reads.cjs');
const {
  muscleParts,
} = require('../../docs/app-plan/epic-3/data/seeds/v1-r2-2026-12-25/gym-library/gym-library-seed-v1.json');
/* global document, window, indexedDB */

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
  await mockReads(page);
  await page.route('**/api/accounts/*', (route) =>
    route.fulfill({ json: account }),
  );
  await page.route('**/api/plans/active/week?schedule=true', (route) =>
    route.fulfill(reply()),
  );
  const uploads = await mockWorkouts(page);
  await page.goto('/home');
  return uploads;
}

const week = {
  planId: 'active-plan',
  version: 1,
  location: 'GYM',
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
              targetId: 'saved-target',
              exercise: {
                id: 'press',
                name: 'Machine chest press',
                targetType: 'WEIGHT_REPS',
                targets: [
                  { role: 'PRIMARY', muscle: 'Chest', part: 'Pectorals' },
                ],
              },
              dose: { targetSets: [{ reps: 10, weightKg: '12.5' }] },
              stage: {
                id: 'track-stage',
                position: 1,
                restSec: 90,
                effort: 'Easy',
                notes: null,
              },
            },
            {
              id: 'fly-slot',
              targetId: 'saved-fly-target',
              exercise: {
                id: 'fly',
                name: 'Pec deck',
                targetType: 'WEIGHT_REPS',
                targets: [
                  { role: 'PRIMARY', muscle: 'Shoulders', part: 'Front delts' },
                ],
              },
              dose: { targetSets: [{ reps: 12, weightKg: '10' }] },
              stage: null,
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
  await expect(page.getByText('Starts with')).toBeVisible();
  await expect(page.getByText('Pec deck')).toHaveCount(0);
  await expect(page.getByText('Move gently')).toHaveCount(0);
  await expect(page.getByText('Stretch gently')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Start workout' }),
  ).toBeEnabled();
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

async function savedDraft(page) {
  return page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('gym-tracker-workouts');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const row = await new Promise((resolve, reject) => {
      const request = db
        .transaction('drafts')
        .objectStore('drafts')
        .get('today-account');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return row?.draft;
  });
}

async function completedWorkouts(page) {
  return page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('gym-tracker-workouts');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const rows = await new Promise((resolve, reject) => {
      const request = db
        .transaction('completed')
        .objectStore('completed')
        .getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return rows;
  });
}

test('Start snapshots one workout, and Resume reopens it after reload', async ({
  page,
}) => {
  let schedule = week;
  await openToday(page, () => ({ json: { success: true, data: schedule } }));
  await page
    .getByRole('button', { name: 'Start workout' })
    .evaluate((button) => {
      button.click();
      button.click();
    });
  await expect(page).toHaveURL(/\/workout$/);
  await expect(page.getByText('Machine chest press')).toBeVisible();
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await expect(
      page.getByRole('timer', { name: 'Workout time' }),
    ).toBeVisible();
  }
  const first = await savedDraft(page);
  expect(first.location).toBe('GYM');
  expect(first.timeZone).toBe('UTC');
  expect(first.sourceDayId).toBe('day-1');
  const exercise = first.sections[1].items[0];
  expect(exercise.sourcePlanItemId).toBe('press-slot');
  expect(exercise.trackStageId).toBe('track-stage');
  expect(exercise.progressionTargetId).toBe('saved-target');
  expect(exercise.sets[0].targetWeightKg).toBe('12.5');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: 'Pec deck' })).toBeVisible();
  await expect
    .poll(async () => (await savedDraft(page)).currentExerciseId)
    .toBe(first.sections[1].items[1].id);
  schedule = {
    ...week,
    days: week.days.map((day) => ({
      ...day,
      focus: 'Changed plan',
      sections: day.sections.map((section) => ({
        ...section,
        items:
          section.name === 'MAIN'
            ? section.items.map((item) => ({
                ...item,
                exercise: { ...item.exercise, name: 'Changed exercise' },
              }))
            : section.items,
      })),
    })),
  };
  await page.getByRole('link', { name: 'Pause and exit' }).click();
  await expect(page.getByText('Up now')).toBeVisible();
  await expect(page.getByText('Pec deck')).toBeVisible();
  await expect(page.getByText('Machine chest press')).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('Pec deck')).toBeVisible();
  await page.getByRole('button', { name: 'Resume workout' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Pec deck' })).toBeVisible();
  expect((await savedDraft(page)).id).toBe(first.id);
  expect((await savedDraft(page)).sections[1].items[0].nameSnapshot).toBe(
    'Machine chest press',
  );
  await page.getByRole('button', { name: 'Discard workout' }).click();
  await page.getByRole('button', { name: 'Keep workout' }).click();
  expect((await savedDraft(page)).id).toBe(first.id);
});

test('logs actual sets and completion-only movements in the phone draft', async ({
  page,
}) => {
  const logWeek = {
    ...week,
    days: week.days.map((day) => ({
      ...day,
      sections: day.sections.map((section) => {
        if (section.name === 'WARMUP')
          return {
            ...section,
            items: [
              {
                id: 'warmup-slot',
                exercise: {
                  id: 'warmup-exercise',
                  name: 'Cat-cow',
                  targetType: 'REPS',
                },
                dose: { reps: 10 },
                stage: null,
              },
            ],
          };
        if (section.name === 'MAIN')
          return {
            ...section,
            items: [
              section.items[0],
              {
                id: 'crunch-slot',
                targetId: 'saved-crunch-target',
                exercise: {
                  id: 'crunch-exercise',
                  name: 'Crunches',
                  targetType: 'REPS',
                },
                dose: { targetSets: [{ reps: 15, weightKg: null }] },
                stage: null,
              },
            ],
          };
        return section;
      }),
    })),
  };
  await openToday(page, () => ({ json: { success: true, data: logWeek } }));
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(page.getByRole('heading', { name: 'Cat-cow' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Mark as done' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Mark as done' }).click();
  await expect(
    page.getByRole('button', { name: 'Done', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'All exercises' }).click();
  const workoutList = page.getByRole('dialog', { name: 'Today’s workout' });
  await expect(workoutList).toBeVisible();
  await expect
    .poll(() =>
      workoutList.evaluate((element) =>
        Math.abs(window.innerHeight - element.getBoundingClientRect().bottom),
      ),
    )
    .toBeLessThan(2);
  await expect(workoutList.getByText('Warm-up')).toBeVisible();
  await expect(workoutList.getByText('Main')).toBeVisible();
  await expect(
    workoutList.getByRole('button', { name: /^Cat-cow/ }),
  ).toBeVisible();
  await workoutList
    .getByRole('button', { name: /^Machine chest press/ })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Machine chest press' }),
  ).toBeVisible();
  await page.getByRole('link', { name: /How to do this exercise/ }).click();
  await expect(page).toHaveURL(/\/plan\/exercises\/press-slot\?from=workout$/);
  await page.getByRole('link', { name: 'Back', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Machine chest press' }),
  ).toBeVisible();
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.getByRole('spinbutton', { name: 'Set 1 reps' }).fill('-2');
  await expect(
    page.getByText('Enter a whole number of reps above zero.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Log set 1' }).click();
  expect(
    (await savedDraft(page)).sections[1].items[0].sets[0].doneAt,
  ).toBeNull();
  await page.getByRole('spinbutton', { name: 'Set 1 reps' }).fill('8');
  await page.getByRole('spinbutton', { name: 'Set 1 weight in kg' }).fill('0');
  await page.getByRole('button', { name: 'Log set 1' }).click();
  await expect(page.getByRole('button', { name: 'Unlog set 1' })).toBeVisible();
  await expect
    .poll(
      async () =>
        (await savedDraft(page)).sections[1].items[0].sets[0].actualWeightKg,
    )
    .toBe('0');
  await page.getByRole('spinbutton', { name: 'Set 1 weight in kg' }).fill('-1');
  await expect(
    page.getByText('Enter a weight from 0 to 99999.99 kg.'),
  ).toBeVisible();
  expect(
    (await savedDraft(page)).sections[1].items[0].sets[0].actualWeightKg,
  ).toBe('0');
  await page.getByRole('spinbutton', { name: 'Set 1 weight in kg' }).fill('0');
  await page.getByRole('button', { name: 'Add set' }).click();
  await expect(
    page.getByRole('spinbutton', { name: 'Set 2 reps' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'All exercises' }).click();
  const partialList = page.getByRole('dialog', { name: 'Today’s workout' });
  await expect(partialList.locator('section h2')).toHaveText([
    'Warm-up',
    'Main',
  ]);
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await expect(
      partialList.getByRole('button', { name: /^Machine chest press/ }),
    ).toBeVisible();
  }
  await expect(
    partialList.getByRole('button', { name: /Cat-cow, done/ }),
  ).toBeVisible();
  await expect(
    partialList.getByRole('button', {
      name: /Machine chest press, not done, 1\/2 sets/,
    }),
  ).toBeVisible();
  await partialList.getByRole('button', { name: /Crunches/ }).click();
  await expect(page.getByRole('heading', { name: 'Crunches' })).toBeVisible();
  await page.getByRole('button', { name: 'All exercises' }).click();
  await page
    .getByRole('dialog', { name: 'Today’s workout' })
    .getByRole('button', { name: /^Machine chest press/ })
    .click();
  await expect(
    page.getByRole('spinbutton', { name: 'Set 1 reps' }),
  ).toHaveValue('8');
  await expect(
    page.getByRole('spinbutton', { name: 'Set 1 weight in kg' }),
  ).toHaveValue('0');
  await page.getByRole('button', { name: 'Delete set 2' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: 'Crunches' })).toBeVisible();
  await expect(page.getByRole('spinbutton', { name: /weight/i })).toHaveCount(
    0,
  );
  await page.getByRole('spinbutton', { name: 'Set 1 reps' }).fill('17');
  await page.getByRole('button', { name: 'Log set 1' }).click();
  await page.getByRole('link', { name: 'Pause and exit' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Resume workout' }).click();
  await expect(page.getByRole('heading', { name: 'Crunches' })).toBeVisible();
  const saved = await savedDraft(page);
  expect(saved.sections[0].items[0].doneAt).not.toBeNull();
  expect(saved.sections[1].items[0].sets[0].actualReps).toBe(8);
  expect(saved.sections[1].items[0].sets[0].targetWeightKg).toBe('12.5');
  expect(saved.sections[1].items[0].sets[0].actualWeightKg).toBe('0');
  expect(saved.sections[1].items[0].doneAt).not.toBeNull();
  expect(saved.sections[1].items[1].sets[0].actualReps).toBe(17);
  expect(saved.sections[1].items[1].sets[0].actualWeightKg).toBeNull();
});

test('Finish confirms partial activity and uploads the saved summary once', async ({
  page,
}) => {
  const uploads = await openToday(page, () => ({
    json: { success: true, data: week },
  }));
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(
    page.getByRole('button', { name: 'Finish workout' }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(
    page.getByRole('button', { name: 'Finish workout' }),
  ).toBeVisible();
  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await expect(
    page.getByRole('dialog', { name: 'You’ve still got exercises left' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Keep going' }).click();
  await page.getByRole('button', { name: 'Previous' }).click();
  await page.getByRole('spinbutton', { name: 'Set 1 reps' }).fill('8');
  await page.getByRole('spinbutton', { name: 'Set 1 weight in kg' }).fill('15');
  await page.getByRole('button', { name: 'Log set 1' }).click();
  const active = await savedDraft(page);
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await page
    .getByRole('button', { name: 'Finish anyway' })
    .evaluate((button) => {
      button.click();
      button.click();
    });
  await expect(page).toHaveURL(new RegExp(`/workout/complete/${active.id}$`));
  await expect(page.getByText('1 of 2 exercises completed')).toBeVisible();
  await expect(page.getByText('120')).toBeVisible();
  await expect(page.getByText('Pectorals')).toBeVisible();
  await expect(page.getByText('Front delts')).toHaveCount(0);
  await expect(
    page.getByText('Saved to your account.', { exact: true }),
  ).toBeVisible();
  expect(uploads).toHaveLength(1);
  expect(uploads[0]).not.toHaveProperty('userId');
  expect(uploads[0].exercises).toHaveLength(2);
  expect(await savedDraft(page)).toBeUndefined();
  // The server has it, so no copy stays on the phone.
  expect(await completedWorkouts(page)).toHaveLength(0);
  expect(uploads[0].id).toBe(active.id);
  expect(uploads[0].endedAt).toBeTruthy();
  expect(
    uploads[0].exercises.find(({ sectionName }) => sectionName === 'MAIN')
      .sets[0],
  ).toMatchObject({
    targetReps: 10,
    targetWeightKg: '12.5',
    actualReps: 8,
    actualWeightKg: '15',
  });
  await page.reload();
  await expect(page.getByText('1 of 2 exercises completed')).toBeVisible();
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});

test('An offline first start keeps a local target snapshot without saving progression', async ({
  page,
}) => {
  const noSavedTarget = {
    ...week,
    days: week.days.map((day) => ({
      ...day,
      sections: day.sections.map((section) => ({
        ...section,
        items:
          section.name === 'MAIN'
            ? section.items.map((item) => ({
                ...item,
                targetId: item.id === 'press-slot' ? null : item.targetId,
              }))
            : section.items,
      })),
    })),
  };
  let progressionWrites = 0;
  await openToday(page, () => ({
    json: { success: true, data: noSavedTarget },
  }));
  await page.route('**/api/plans/active/items/*/progression', (route) => {
    progressionWrites++;
    return route.fulfill({ status: 500 });
  });
  await expect(
    page.getByRole('button', { name: 'Start workout' }),
  ).toBeEnabled();
  await goOffline(page);
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(page).toHaveURL(/\/workout$/);
  const exercise = (await savedDraft(page)).sections[1].items[0];
  expect(exercise.progressionTargetId).toBeNull();
  expect(exercise.sets[0].targetWeightKg).toBe('12.5');
  expect(progressionWrites).toBe(0);
});

test('Workout timer pauses away from its screen and resumes the saved active time', async ({
  page,
}) => {
  await openToday(page, () => ({ json: { success: true, data: week } }));
  await expect(
    page.getByRole('button', { name: 'Start workout' }),
  ).toBeEnabled();
  // Only runFor moves the clock, so a slow machine cannot add seconds.
  await page.clock.pauseAt(new Date('2027-01-04T12:10:00Z'));
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(page).toHaveURL(/\/workout$/);
  const workoutId = (await savedDraft(page)).id;
  await page.getByRole('spinbutton', { name: 'Set 1 reps' }).fill('9');
  await page.getByRole('button', { name: 'Log set 1' }).click();
  await page.clock.runFor(2200);
  await expect(page.locator('[role="timer"]')).toHaveText('00:02');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.runFor(2000);
  await expect(page.getByRole('timer', { name: 'Workout time' })).toHaveText(
    '00:02',
  );
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: false,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.runFor(1100);
  await expect(page.getByRole('timer', { name: 'Workout time' })).toHaveText(
    '00:03',
  );
  await page.getByRole('button', { name: 'All exercises' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Today’s workout' }),
  ).toBeVisible();
  await page.clock.runFor(2000);
  await expect(page.locator('[role="timer"]')).toHaveText('00:03');
  await page
    .getByRole('dialog', { name: 'Today’s workout' })
    .getByRole('button', { name: /^Machine chest press/ })
    .click();
  await page.getByRole('link', { name: /How to do this exercise/ }).click();
  await page.clock.runFor(2000);
  await page.getByRole('link', { name: 'Back', exact: true }).click();
  await expect(page.getByRole('timer', { name: 'Workout time' })).toHaveText(
    '00:03',
  );
  await page.clock.runFor(1100);
  await expect(page.getByRole('timer', { name: 'Workout time' })).toHaveText(
    '00:04',
  );
  const readSeconds = async () => {
    const [minutes, seconds] = (
      await page.getByRole('timer', { name: 'Workout time' }).textContent()
    )
      .split(':')
      .map(Number);
    return minutes * 60 + seconds;
  };
  await page.getByRole('link', { name: 'Pause and exit' }).click();
  await expect
    .poll(async () => Math.floor((await savedDraft(page)).activeMs / 1000))
    .toBeGreaterThanOrEqual(4);
  const firstPauseMs = (await savedDraft(page)).activeMs;
  await page.clock.runFor(3000);
  expect((await savedDraft(page)).activeMs).toBe(firstPauseMs);
  await page.getByRole('button', { name: 'Resume workout' }).click();
  const resumedSeconds = await readSeconds();
  expect(resumedSeconds).toBeGreaterThanOrEqual(
    Math.floor(firstPauseMs / 1000),
  );
  expect(resumedSeconds).toBeLessThanOrEqual(
    Math.floor(firstPauseMs / 1000) + 1,
  );
  await expect(
    page.getByRole('spinbutton', { name: 'Set 1 reps' }),
  ).toHaveValue('9');
  expect((await savedDraft(page)).id).toBe(workoutId);
  await page.clock.runFor(1100);
  const afterResumeSeconds = await readSeconds();
  expect(afterResumeSeconds - resumedSeconds).toBeGreaterThanOrEqual(1);
  expect(afterResumeSeconds - resumedSeconds).toBeLessThanOrEqual(2);
  await page.getByRole('link', { name: 'Pause and exit' }).click();
  await expect
    .poll(async () => (await savedDraft(page)).activeMs)
    .toBeGreaterThan(firstPauseMs);
  const secondPauseMs = (await savedDraft(page)).activeMs;
  await page.clock.runFor(3000);
  expect((await savedDraft(page)).activeMs).toBe(secondPauseMs);
  await page.getByRole('button', { name: 'Resume workout' }).click();
  const secondResumeSeconds = await readSeconds();
  expect(secondResumeSeconds).toBeGreaterThanOrEqual(
    Math.floor(secondPauseMs / 1000),
  );
  expect(secondResumeSeconds).toBeLessThanOrEqual(
    Math.floor(secondPauseMs / 1000) + 1,
  );
  expect((await savedDraft(page)).id).toBe(workoutId);
});

test('Start saves a missing default progression before freezing its targets', async ({
  page,
}) => {
  let reads = 0;
  let saved = 0;
  await openToday(page, () => {
    reads++;
    return {
      json: {
        success: true,
        data: {
          ...week,
          days: week.days.map((day) => ({
            ...day,
            sections: day.sections.map((section) => ({
              ...section,
              items:
                section.name === 'MAIN'
                  ? section.items.map((item) => ({
                      ...item,
                      targetId:
                        item.id === 'press-slot'
                          ? reads >= 3
                            ? 'new-target'
                            : null
                          : item.targetId,
                      dose:
                        item.id === 'press-slot' && reads >= 3
                          ? { targetSets: [{ reps: 12, weightKg: null }] }
                          : item.dose,
                    }))
                  : section.items,
            })),
          })),
        },
      },
    };
  });
  await page.route(
    '**/api/plans/active/items/press-slot/progression',
    (route) => {
      if (route.request().method() === 'POST') {
        saved++;
        return route.fulfill({
          json: { success: true, data: { saved: true } },
        });
      }
      return route.fulfill({
        json: {
          success: true,
          data: {
            exerciseId: 'press',
            name: 'Machine chest press',
            targetType: 'WEIGHT_REPS',
            defaults: { sets: 1, reps: 12 },
            version: 0,
            currentTargetId: 'new-target',
            targets: [
              {
                id: 'new-target',
                sessionsToStay: 4,
                sessions: 0,
                sets: [{ reps: 12, weightKg: null }],
              },
            ],
          },
        },
      });
    },
  );
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(page).toHaveURL(/\/workout$/);
  expect(saved).toBe(1);
  const exercise = (await savedDraft(page)).sections[1].items[0];
  expect(exercise.progressionTargetId).toBe('new-target');
  expect(exercise.sets[0].targetReps).toBe(12);
  expect(exercise.sets[0].targetWeightKg).toBeNull();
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

async function finishFirstSet(page) {
  await page.getByRole('button', { name: 'Start workout' }).click();
  await page.getByRole('button', { name: 'Log set 1' }).click();
  await expect(page.getByRole('button', { name: 'Unlog set 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await page.getByRole('button', { name: 'Finish anyway' }).click();
  await expect(page).toHaveURL(/\/workout\/complete\//);
}

test('a rejected upload stays on the phone and retries only when asked', async ({
  page,
}) => {
  await openToday(page, () => ({ json: { success: true, data: week } }));
  let uploads = 0;
  let accept = false;
  let rejection = { status: 409, message: 'Already saved.' };
  await page.route('**/api/workouts', (route) => {
    uploads++;
    return accept
      ? route.fulfill({ json: { success: true, data: {} } })
      : route.fulfill({
          status: rejection.status,
          json: { success: false, error: { message: rejection.message } },
        });
  });
  await finishFirstSet(page);
  await expect(page.getByText(/not uploaded\. Already saved\./)).toBeVisible();
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.getByRole('link', { name: 'Done' }).click();
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByRole('link', { name: /Upload failed/ }).click();
  expect(uploads).toBe(1);
  // Field-level validation text never reaches the user.
  rejection = { status: 400, message: 'exercises.0.id must be a UUID' };
  await page.getByRole('button', { name: 'Try upload again' }).click();
  await expect(page.getByText(/could not read this workout/)).toBeVisible();
  await expect(page.getByText(/must be a UUID/)).toHaveCount(0);
  accept = true;
  await page.getByRole('button', { name: 'Try upload again' }).click();
  await expect(
    page.getByText('Saved to your account.', { exact: true }),
  ).toBeVisible();
  expect(uploads).toBe(3);
});

test('a workout that cannot upload stays 14 days, warns, and gets a last try', async ({
  page,
}) => {
  await openToday(page, () => ({ json: { success: true, data: week } }));
  let answer = { status: 503, json: { success: false } };
  let uploads = 0;
  await page.route('**/api/workouts', (route) => {
    uploads++;
    return route.fulfill(answer);
  });
  await finishFirstSet(page);
  await expect(page.getByText('Waiting to upload.')).toBeVisible();
  const open = async (date) => {
    await page.clock.setFixedTime(new Date(date + 'T12:00:00Z'));
    const before = uploads;
    await page.goto('/home');
    await expect.poll(() => uploads).toBeGreaterThan(before);
  };
  const card = page.getByRole('region', { name: 'Workouts not uploaded yet' });
  await open('2027-01-06');
  await expect(card).toContainText('Waiting to upload');
  await expect(card).not.toContainText('Will be removed');
  await open('2027-01-12');
  await expect(card).toContainText(
    'Will be removed from this phone after Jan 18',
  );
  // Server trouble is not a refusal, so it stays past the date.
  await open('2027-01-24');
  await expect(card).toContainText('if the next upload fails');
  expect(await completedWorkouts(page)).toHaveLength(1);
  // The first refusal still leaves a day to see the warning.
  answer = {
    status: 409,
    json: { success: false, error: { message: 'Already saved.' } },
  };
  await open('2027-01-24');
  await expect(card).toContainText('Upload failed');
  await expect(card).toContainText('after Jan 25');
  await open('2027-01-26');
  await expect(
    page.getByText(/could not accept was removed from this phone/).first(),
  ).toBeVisible();
  await expect(card).toHaveCount(0);
  expect(await completedWorkouts(page)).toHaveLength(0);
});

test('a workout still uploads after a long break', async ({ page }) => {
  const uploads = await openToday(page, () => ({
    json: { success: true, data: week },
  }));
  await page.getByRole('button', { name: 'Start workout' }).click();
  await page.getByRole('button', { name: 'Log set 1', exact: true }).click();
  await page.getByRole('button', { name: 'Unlog set 1' }).waitFor();
  await page.context().setOffline(true);
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await page.getByRole('button', { name: 'Finish anyway' }).click();
  await expect(page.getByText(/when you’re back online/)).toBeVisible();
  await page.clock.setFixedTime(new Date('2027-02-10T12:00:00Z'));
  await page.context().setOffline(false);
  await expect(
    page.getByText('Saved to your account.', { exact: true }),
  ).toBeVisible();
  expect(uploads).toHaveLength(1);
  expect(await completedWorkouts(page)).toHaveLength(0);
});

test('reconnecting while an upload is failing tries again at once', async ({
  page,
}) => {
  await openToday(page, () => ({ json: { success: true, data: week } }));
  let fail;
  let uploads = 0;
  await page.route('**/api/workouts', async (route) => {
    uploads++;
    if (uploads > 1)
      return route.fulfill({ json: { success: true, data: {} } });
    await new Promise((resolve) => (fail = resolve));
    return route.fulfill({ status: 503, json: { success: false } });
  });
  await finishFirstSet(page);
  await expect(page.getByText('Uploading…')).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  fail();
  await expect(
    page.getByText('Saved to your account.', { exact: true }),
  ).toBeVisible();
  expect(uploads).toBe(2);
});

test('clearing a logged set makes it incomplete again', async ({ page }) => {
  await openToday(page, () => ({ json: { success: true, data: week } }));
  await page.getByRole('button', { name: 'Start workout' }).click();
  await page.getByRole('button', { name: 'Log set 1' }).click();
  const reps = page.getByRole('spinbutton', { name: 'Set 1 reps' });
  await expect(page.getByRole('button', { name: 'Unlog set 1' })).toBeVisible();
  await reps.fill('');
  await expect(
    page.getByRole('button', { name: 'Log set 1', exact: true }),
  ).toBeVisible();
  const exercise = (await savedDraft(page)).sections[1].items[0];
  expect(exercise.sets[0].doneAt).toBeNull();
  expect(exercise.doneAt).toBeNull();
  await reps.fill('1001');
  await expect(page.getByText('Enter 1000 reps or fewer.')).toBeVisible();
});

test('an unfinished workout stays open on later days and sign-out asks first', async ({
  page,
}) => {
  let plan = week;
  await openToday(page, () => ({ json: { success: true, data: plan } }));
  await expect(page.getByText(/Started/)).toHaveCount(0);
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(page).toHaveURL(/\/workout$/);
  const { id } = await savedDraft(page);
  // The plan was also reset meanwhile.
  plan = { ...week, planId: '00000000-0000-4000-8000-0000000000ff' };
  await page.clock.setFixedTime(new Date('2027-01-06T12:00:00Z'));
  await page.goto('/home');
  await expect(page.getByText('Resume workout')).toBeVisible();
  await expect(page.getByText(/Started Monday, Jan(uary)? 4/)).toBeVisible();
  expect((await savedDraft(page)).id).toBe(id);
  await page.getByRole('link', { name: 'Profile', exact: true }).click();
  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByRole('button', { name: 'Sign out' }).click();
  const dialog = page.getByRole('dialog', {
    name: 'Sign out with unsaved workouts?',
  });
  await expect(dialog.getByText(/an unfinished workout/)).toBeVisible();
  await dialog.getByRole('button', { name: 'Stay signed in' }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await dialog.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/log-in$/);
  expect((await savedDraft(page)).id).toBe(id);
});

test('a failed phone save keeps the workout open instead of claiming it is done', async ({
  page,
}) => {
  await openToday(page, () => ({ json: { success: true, data: week } }));
  await page.getByRole('button', { name: 'Start workout' }).click();
  await page.getByRole('button', { name: 'Log set 1' }).click();
  await expect(page.getByRole('button', { name: 'Unlog set 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.evaluate(() => {
    const { put } = window.IDBObjectStore.prototype;
    window.IDBObjectStore.prototype.put = function (...args) {
      if (window.storageWorks) return put.apply(this, args);
      throw new window.DOMException('Full', 'QuotaExceededError');
    };
  });
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await page.getByRole('button', { name: 'Finish anyway' }).click();
  await expect(
    page.getByText(/Could not save the completed workout/),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/workout$/);
  expect(await completedWorkouts(page)).toHaveLength(0);
  expect(
    (await savedDraft(page)).sections[1].items[0].sets[0].doneAt,
  ).not.toBeNull();
  await page.evaluate(() => (window.storageWorks = true));
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await page.getByRole('button', { name: 'Finish anyway' }).click();
  await expect(page).toHaveURL(/\/workout\/complete\//);
});

test('offline without a downloaded plan explains that a connection is needed', async ({
  page,
  context,
}) => {
  await openToday(page, () => ({ status: 503, json: { success: false } }));
  await expect(page.getByText(/Could not load today/)).toBeVisible();
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText(/Connect to the internet once/)).toBeVisible();
});

test('workout controls are tappable and show keyboard focus on a small phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await openToday(page, () => ({ json: { success: true, data: week } }));
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(page.getByRole('button', { name: 'Log set 1' })).toBeVisible();
  const problems = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    const control = await page.evaluate(() => {
      const element = document.activeElement;
      if (!element || element === document.body) return null;
      const style = window.getComputedStyle(element);
      const { width, height } = element.getBoundingClientRect();
      return {
        name: element.getAttribute('aria-label') ?? element.textContent,
        width,
        height,
        focus:
          (style.outlineStyle !== 'none' && style.outlineWidth !== '0px') ||
          style.boxShadow !== 'none',
      };
    });
    if (
      control &&
      (!control.focus || control.width < 40 || control.height < 40)
    )
      problems.push(control);
  }
  expect(problems).toEqual([]);
});

test('the way back to a workout survives nested screens and an offline finish', async ({
  page,
  context,
}) => {
  const plan = structuredClone(week);
  for (const item of plan.days.flatMap((day) =>
    day.sections.flatMap((section) => section.items),
  ))
    if (item.exercise)
      Object.assign(item.exercise, { instructions: [], commonMistakes: [] });
  await openToday(page, () => ({ json: { success: true, data: plan } }));
  await page.getByRole('button', { name: 'Start workout' }).click();
  await page.getByRole('button', { name: 'Log set 1', exact: true }).click();
  await page.getByRole('button', { name: 'Unlog set 1' }).waitFor();
  // Clearing the value of a logged set also removes its completion.
  await page.getByRole('spinbutton', { name: 'Set 1 reps' }).fill('');
  await expect(
    page.getByRole('button', { name: 'Log set 1', exact: true }),
  ).toBeVisible();
  await page.getByRole('spinbutton', { name: 'Set 1 reps' }).fill('9');
  await page.getByRole('button', { name: 'Log set 1', exact: true }).click();
  await context.setOffline(true);
  await page.getByRole('link', { name: /How to do this exercise/ }).click();
  // A running workout keeps its exercises, so stages cannot change from here.
  await expect(
    page.getByRole('heading', { name: 'Machine chest press' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Exercise stages' }),
  ).toHaveCount(0);
  await page.getByRole('link', { name: /^Exercise progression/ }).click();
  await expect(page).toHaveURL(/progression\?from=workout$/);
  await page.getByRole('link', { name: 'Back', exact: true }).click();
  await page.getByRole('link', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/\/workout$/);
  await page.getByRole('button', { name: 'All exercises' }).click();
  await page.getByRole('button', { name: /^Back to/ }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await page.getByRole('button', { name: 'Finish anyway' }).click();
  await expect(page.getByRole('heading', { name: 'Done.' })).toBeVisible();
  await expect(page).toHaveURL(/\/workout\/complete\//);
  expect(await completedWorkouts(page)).toHaveLength(1);
});

test('a finished workout shows as done today and adds to progress', async ({
  page,
}) => {
  await openToday(page, () => ({ json: { success: true, data: week } }));
  const card = page.getByRole('region', { name: 'Your progress' });
  await expect(
    card.getByRole('img', { name: '0 of 5 workout days this week' }),
  ).toBeVisible();
  await expect(card).toContainText('5 to go this week — today makes it 1');
  await finishFirstSet(page);
  await expect(card).toContainText('1 of 20 this month');
  // The map shows only trained muscles and names them in text.
  await expect(page.locator('[data-region=chest]').first()).toHaveCount(0);
  await expect(page.getByText('Pectorals')).toBeVisible();
  await page.getByRole('link', { name: 'Done' }).click();
  await expect(page.getByText('Done today')).toBeVisible();
  await expect(card).toContainText('4 to go this week');
  await expect(card).not.toContainText('today makes it');
  await expect(page.getByRole('button', { name: 'Start workout' })).toHaveCount(
    0,
  );
  await page.reload();
  await page.getByRole('link', { name: 'View summary' }).click();
  await expect(page).toHaveURL(/\/workout\/complete\//);
  // The same weekday a week later offers its workout again.
  await page.clock.setFixedTime(new Date('2027-01-11T12:00:00Z'));
  await page.goto('/home');
  await expect(
    page.getByRole('button', { name: 'Start workout' }),
  ).toBeEnabled();
});

test('a workout finished on another phone is done, and failed progress still allows Start', async ({
  page,
}) => {
  let answer = { status: 503, json: { success: false } };
  await page.route(/\/api\/workouts\/progress\?/, (route) =>
    route.fulfill(answer),
  );
  await openToday(page, () => ({ json: { success: true, data: week } }));
  await page.route(/\/api\/workouts\/progress\?/, (route) =>
    route.fulfill(answer),
  );
  await page.reload();
  await expect(page.getByText(/Could not load your progress/)).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Start workout' }),
  ).toBeEnabled();
  answer = {
    json: {
      success: true,
      data: {
        days: ['2027-01-04'],
        weekTarget: 5,
        monthTarget: 20,
        lastWeekTarget: 5,
        finishedToday: [{ id: 'other-phone', sourceDayId: 'day-1' }],
      },
    },
  };
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(
    page.getByRole('link', { name: 'View summary' }),
  ).toHaveAttribute('href', '/workout/complete/other-phone');
});

test('every seeded muscle part has a place on the body map', async ({
  page,
}) => {
  const plan = structuredClone(week);
  plan.days[0].sections[1].items[0].exercise.targets = [
    ...muscleParts.map(({ name }) => ({
      role: name === 'Triceps — long head' ? 'SECONDARY' : 'PRIMARY',
      muscle: 'Any',
      part: name,
    })),
    { role: 'SECONDARY', muscle: 'Neck', part: 'Neck' },
  ];
  await openToday(page, () => ({ json: { success: true, data: plan } }));
  await finishFirstSet(page);
  const regions = await page
    .locator('[data-region]')
    .evaluateAll((all) => [...new Set(all.map((e) => e.dataset.region))]);
  expect(regions.sort()).toEqual([
    'biceps',
    'calves',
    'chest',
    'core',
    'forearms',
    'glutes',
    'hamstrings',
    'lats',
    'quads',
    'shoulders',
    'triceps',
    'upperBack',
  ]);
  // Shared names appear once, and a part without a region is still named.
  await expect(page.getByText('Triceps', { exact: true })).toHaveCount(1);
  await expect(page.getByText('Neck · assist')).toBeVisible();
});

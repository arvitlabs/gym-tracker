const { expect } = require('@playwright/test');

const profile = {
  heightCm: 175,
  weightKg: 70,
  age: 27,
  goal: 'BUILD_MUSCLE',
  experience: 'BEGINNER',
  location: 'GYM',
  plan: { location: 'GYM', trainingDays: 5 },
};
const week = {
  planId: 'plan',
  version: 1,
  location: 'GYM',
  days: [
    { id: 'day', weekday: 'MONDAY', position: 1, focus: 'Chest', sections: [] },
  ],
};
const progress = {
  days: [],
  weekTarget: 5,
  monthTarget: 20,
  lastWeekTarget: null,
  finishedToday: [],
  doneThisWeek: [],
};

/** Default answers for reads that most screens make. A later route wins. */
async function mockReads(page) {
  const reply = (data) => (route) =>
    route.fulfill({ json: { success: true, data } });
  await page.route(/\/api\/workouts\/progress\?/, reply(progress));
  await page.route(/\/api\/profile$/, reply(profile));
  await page.route('**/api/plans/active/week?schedule=true', reply(week));
}

/** Saved-workout detail, as the API builds it from an upload. */
function detail(upload) {
  const sections = new Map();
  for (const exercise of upload.exercises) {
    const section = sections.get(exercise.sectionPosition) ?? {
      name: exercise.sectionName,
      items: [],
    };
    sections.set(exercise.sectionPosition, section);
    section.items.push(exercise);
  }
  return { ...upload, focus: 'Chest & abs', sections: [...sections.values()] };
}

/** Accepts uploads and answers later reads with them. */
async function mockWorkouts(page) {
  const saved = [];
  const reply = (route, data) =>
    route.fulfill({ json: { success: true, data } });
  await page.route(/\/api\/workouts\/progress\?/, (route) => {
    const today = new URL(route.request().url()).searchParams.get('today');
    const date = (workout) => workout.endedAt.slice(0, 10);
    return reply(route, {
      ...progress,
      days: [...new Set(saved.map(date))],
      finishedToday: saved
        .filter((workout) => date(workout) === today)
        .map(({ id, sourceDayId }) => ({ id, sourceDayId })),
    });
  });
  await page.route(/\/api\/workouts\/[^/?]+$/, (route) => {
    const id = route.request().url().split('/').pop();
    const workout = saved.find((entry) => entry.id === id);
    return workout
      ? reply(route, detail(workout))
      : route.fulfill({ status: 404, json: { success: false } });
  });
  await page.route('**/api/workouts', (route) => {
    saved.push(route.request().postDataJSON());
    return reply(route, {});
  });
  return saved;
}

/** Lose the signal and choose offline mode, unless a workout is open. */
async function goOffline(page) {
  await page.context().setOffline(true);
  await page.getByRole('button', { name: 'Go offline' }).click();
  await expect(page.getByText('Offline mode')).toBeVisible();
}

module.exports = { goOffline, mockReads, mockWorkouts, profile, progress };

const profile = {
  heightCm: 175,
  weightKg: 70,
  age: 27,
  goal: 'BUILD_MUSCLE',
  experience: 'BEGINNER',
  location: 'GYM',
  plan: { location: 'GYM', trainingDays: 5 },
};
const progress = {
  days: [],
  weekTarget: 5,
  monthTarget: 20,
  lastWeekTarget: null,
  finishedToday: [],
};

/** Default answers for reads that most screens make. A later route wins. */
async function mockReads(page) {
  const reply = (data) => (route) =>
    route.fulfill({ json: { success: true, data } });
  await page.route(/\/api\/workouts\/progress\?/, reply(progress));
  await page.route(/\/api\/profile$/, reply(profile));
}

module.exports = { mockReads, profile, progress };

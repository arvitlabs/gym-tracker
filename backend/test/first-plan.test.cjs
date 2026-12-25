const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { resolve } = require('node:path');

test('first plan is atomic, account-scoped and safe to retry', async () => {
  const url = new URL(process.env.TEST_DATABASE_URL);
  assert.match(url.pathname, /^\/gymtracker_test_[a-z0-9]+$/);
  assert.notEqual(url.pathname, new URL(process.env.DATABASE_URL).pathname);
  process.env.DATABASE_URL = url.href;
  const {
    DatabaseService,
  } = require('../dist/infrastructure/database/database.module');
  const {
    FirstPlanRepository,
  } = require('../dist/features/onboarding/persistence/first-plan.repository');
  const db = new DatabaseService();
  const plans = new FirstPlanRepository(db);
  try {
    const createUser = () =>
      db.user.create({
        data: {
          name: 'Tester',
          phone: randomUUID().slice(0, 16),
          passwordHash: 'unused',
        },
      });
    const user = await createUser();
    const other = await createUser();
    const answers = {
      heightCm: 175,
      weightKg: 70,
      age: 27,
      gender: 'Male',
      goal: 'BUILD_MUSCLE',
      experience: 'INTERMEDIATE',
      location: 'GYM',
      trainingDays: 5,
      painAreas: [],
      postureConcerns: ['Rounded shoulders'],
      timeZone: 'Asia/Kolkata',
    };
    const generate = () => plans.generate(user.id, answers);
    await assert.rejects(generate(), { status: 409 });
    assert.equal(await db.profile.count({ where: { userId: user.id } }), 0);
    execFileSync('npm', ['run', 'db:publish:five-day'], {
      cwd: resolve(__dirname, '..'),
    });
    const published = await db.planTemplate.findFirstOrThrow({
      where: { isPublished: true },
      include: { days: true },
    });
    const [a, b] = await Promise.all([generate(), generate()]);
    assert.deepEqual(a, b);
    assert.equal(await db.plan.count({ where: { userId: user.id } }), 1);
    const schedule = await db.planDay.findMany({ where: { planId: a.id } });
    assert.deepEqual(
      new Set(schedule.map((d) => d.templateDayId)),
      new Set(published.days.map((d) => d.id)),
    );
    const tracks = await db.userTrackState.findMany({
      where: { userId: user.id },
    });
    assert.equal(tracks.length, 20);
    assert(tracks.every((t) => t.stagePosition === 1));
    const result = await plans.result(user.id);
    assert.deepEqual(
      result.days.map((d) => d.exerciseCount),
      [5, 3, 5, 5, 4],
    );
    await assert.rejects(plans.result(other.id), { status: 404 });
    await db.planDay.update({
      where: { id: schedule[0].id },
      data: { weekday: 'SUNDAY' },
    });
    assert.deepEqual(await generate(), a);
    assert.equal(
      (await db.planDay.findUniqueOrThrow({ where: { id: schedule[0].id } }))
        .weekday,
      'SUNDAY',
    );
    assert.deepEqual(
      await db.planTemplate.findUnique({
        where: { id: published.id },
        include: { days: { orderBy: { id: 'asc' } } },
      }),
      {
        ...published,
        days: published.days.sort((x, y) => x.id.localeCompare(y.id)),
      },
    );
  } finally {
    await db.$disconnect();
  }
});

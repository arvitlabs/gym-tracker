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
    const {
      ActivePlanService,
    } = require('../dist/features/plan/active-plan.service');
    const {
      ActivePlanRepository,
    } = require('../dist/features/plan/persistence/active-plan.repository');
    const activePlan = new ActivePlanService(new ActivePlanRepository(db));
    await assert.rejects(activePlan.getWeek(other.id), { status: 404 });
    const days = await activePlan.getWeek(user.id);
    assert.deepEqual(
      days.map((d) => d.focus),
      result.days.map((d) => d.focus),
    );
    assert.equal(
      days.flatMap((day) => day.sections.flatMap((section) => section.items))
        .length,
      69,
    );
    assert.deepEqual(
      days[0].sections.map((s) => s.name),
      ['WARMUP', 'MAIN', 'COOLDOWN'],
    );
    const chest = days[0].sections[1].items[0];
    assert.equal(chest.stage.position, 1);
    const upper = await db.track.findFirstOrThrow({
      where: { musclePart: { code: 'CHEST_UPPER' }, location: 'GYM' },
    });
    await db.userTrackState.update({
      where: { userId_trackId: { userId: user.id, trackId: upper.id } },
      data: { stagePosition: 2, workingWeightKg: 12.5 },
    });
    const progressed = await activePlan.getWeek(user.id);
    assert.equal(progressed[0].sections[1].items[0].stage.position, 2);
    assert.equal(progressed[0].sections[1].items[0].dose.weightKg, '12.5');
    assert.notEqual(
      progressed[0].sections[1].items[0].exercise.id,
      chest.exercise.id,
    );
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

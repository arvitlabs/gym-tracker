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
    const { days, location } = await activePlan.getWeek(user.id);
    assert.equal(location, 'GYM');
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
    assert.match(chest.stage.id, /^[0-9a-f-]{36}$/);
    assert.equal(chest.targetId, null);
    const upper = await db.track.findFirstOrThrow({
      where: { musclePart: { code: 'CHEST_UPPER' }, location: 'GYM' },
    });
    await db.userTrackState.update({
      where: { userId_trackId: { userId: user.id, trackId: upper.id } },
      data: { stagePosition: 2, workingWeightKg: 12.5 },
    });
    const { days: progressed } = await activePlan.getWeek(user.id);
    assert.equal(progressed[0].sections[1].items[0].stage.position, 2);
    assert.equal(progressed[0].sections[1].items[0].dose.weightKg, '12.5');
    assert.notEqual(
      progressed[0].sections[1].items[0].exercise.id,
      chest.exercise.id,
    );
    await checkProgression(db, activePlan, user.id, other.id);
    await checkReorder(activePlan, user.id, other.id);
    await checkSwaps(db, activePlan, user.id, other.id);
    assert.deepEqual(await generate(), a);
    await checkReset(db, activePlan, user.id, other.id);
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

async function checkSwaps(db, service, owner, other) {
  const read = () => service.getWeek(owner);
  const initial = await read();
  const assignment = (week, name) =>
    week.days.find((d) => d.weekday === name)?.id ?? null;
  const move = (week, from, to) => ({
    planId: week.planId,
    version: week.version,
    requestId: randomUUID(),
    from,
    to,
    dayId: assignment(week, from),
    targetDayId: assignment(week, to),
  });
  const submit = (input) => service.swap(owner, input);
  await assert.rejects(submit(move(initial, 'MONDAY', 'MONDAY')), {
    status: 400,
  });
  const moveToRest = move(initial, 'MONDAY', 'SUNDAY');
  await assert.rejects(service.swap(other, moveToRest), { status: 404 });
  await assert.rejects(submit({ ...moveToRest, targetDayId: randomUUID() }), {
    status: 409,
  });
  await submit(moveToRest);
  const sunday = await read();
  assert.equal(assignment(sunday, 'MONDAY'), null);
  assert.equal(assignment(sunday, 'SUNDAY'), moveToRest.dayId);
  assert.equal(sunday.version, initial.version + 1);

  const swap = move(sunday, 'THURSDAY', 'SUNDAY');
  const [one, two] = await Promise.all([submit(swap), submit(swap)]);
  assert.deepEqual(one, two);
  await assert.rejects(submit({ ...swap, to: 'MONDAY' }), { status: 409 });
  await assert.rejects(submit(move(sunday, 'FRIDAY', 'SATURDAY')), {
    status: 409,
  });
  const changed = await read();
  assert.equal(changed.version, sunday.version + 1);
  assert.equal(assignment(changed, 'THURSDAY'), swap.targetDayId);
  assert.equal(assignment(changed, 'SUNDAY'), swap.dayId);

  const race = await Promise.allSettled([
    submit(move(changed, 'THURSDAY', 'MONDAY')),
    submit(move(changed, 'FRIDAY', 'SATURDAY')),
  ]);
  assert.equal(race.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(race.find((r) => r.status === 'rejected').reason.status, 409);
  const before = await read();
  const failing = move(before, 'TUESDAY', 'WEDNESDAY');
  // Force the second write to fail after the source has been parked at NULL.
  await db.$executeRaw`ALTER TABLE "PlanDay" ADD CONSTRAINT test_reject_second_write CHECK (position <> 3 OR weekday <> 'TUESDAY')`;
  try {
    await assert.rejects(submit(failing));
    assert.deepEqual(await read(), before);
    assert.equal(
      await db.planDaySwapRequest.count({ where: { planId: before.planId } }),
      3,
    );
  } finally {
    await db.$executeRaw`ALTER TABLE "PlanDay" DROP CONSTRAINT test_reject_second_write`;
  }
  await db.plan.update({
    where: { id: before.planId },
    data: { status: 'ARCHIVED', archivedAt: new Date() },
  });
  assert.deepEqual(await submit(swap), one);
  await assert.rejects(submit(move(before, 'TUESDAY', 'FRIDAY')), {
    status: 409,
  });
  await db.plan.update({
    where: { id: before.planId },
    data: { status: 'ACTIVE', archivedAt: null },
  });
}

async function checkReorder(service, owner, other) {
  const initial = await service.getWeek(owner);
  const day = initial.days[0];
  const section = day.sections.find((entry) => entry.name === 'MAIN');
  const original = section.items
    .filter((item) => item.exercise)
    .map((item) => item.id);
  const request = {
    planId: initial.planId,
    version: initial.version,
    dayId: day.id,
    sectionId: section.id,
    itemIds: [...original].reverse(),
  };
  await assert.rejects(service.reorder(other, request), { status: 404 });
  await assert.rejects(
    service.reorder(owner, { ...request, itemIds: [request.itemIds[0]] }),
    { status: 409 },
  );
  await service.reorder(owner, request);
  const updated = await service.getWeek(owner);
  assert.deepEqual(
    updated.days[0].sections
      .find((entry) => entry.id === section.id)
      .items.filter((item) => item.exercise)
      .map((item) => item.id),
    request.itemIds,
  );
  await assert.rejects(service.reorder(owner, request), { status: 409 });
  assert.equal(updated.version, initial.version + 1);
}

async function checkReset(db, service, owner, other) {
  const old = await service.getWeek(owner);
  const progress = await db.userTrackState.findMany({
    where: { userId: owner },
    orderBy: { trackId: 'asc' },
  });
  const workout = await db.workout.create({
    data: {
      id: randomUUID(),
      userId: owner,
      planId: old.planId,
      sourceDayId: old.days[0].id,
      location: 'GYM',
      startedAt: new Date(),
      endedAt: new Date(),
      durationSeconds: 10,
      timeZone: 'UTC',
      payloadHash: 'test',
    },
  });
  const request = { planId: old.planId, version: old.version };
  await assert.rejects(service.reset(other, request), { status: 404 });
  const results = await Promise.allSettled([
    service.reset(owner, request),
    service.reset(owner, request),
  ]);
  assert.equal(
    results.filter((result) => result.status === 'fulfilled').length,
    1,
  );
  assert.equal(
    results.find((result) => result.status === 'rejected').reason.status,
    409,
  );
  const updated = await service.getWeek(owner);
  assert.notEqual(updated.planId, old.planId);
  const oldPlan = await db.plan.findUniqueOrThrow({
    where: { id: old.planId },
  });
  const newPlan = await db.plan.findUniqueOrThrow({
    where: { id: updated.planId },
  });
  assert.equal(oldPlan.status, 'ARCHIVED');
  assert.equal(newPlan.status, 'ACTIVE');
  assert.equal(oldPlan.archivedAt.getTime(), newPlan.activatedAt.getTime());
  assert.equal(
    await db.plan.count({ where: { userId: owner, status: 'ACTIVE' } }),
    1,
  );
  assert.equal(
    (await db.workout.findUniqueOrThrow({ where: { id: workout.id } })).planId,
    old.planId,
  );
  assert.deepEqual(
    await db.userTrackState.findMany({
      where: { userId: owner },
      orderBy: { trackId: 'asc' },
    }),
    progress,
  );
  const template = await db.planTemplateDay.findMany({
    where: { templateId: newPlan.templateId },
    orderBy: { position: 'asc' },
  });
  assert.deepEqual(
    updated.days.map((day) => day.weekday),
    template.map((day) => day.weekday),
  );
}

async function checkProgression(db, planService, owner, other) {
  const {
    ExerciseProgressionRepository,
  } = require('../dist/features/plan/persistence/exercise-progression.repository');
  const {
    ExerciseProgressionService,
  } = require('../dist/features/plan/exercise-progression.service');
  const service = new ExerciseProgressionService(
    new ExerciseProgressionRepository(db),
  );
  const week = await planService.getWeek(owner);
  const items = week.days[0].sections.find(
    (part) => part.name === 'MAIN',
  ).items;
  const item = items[0];
  assert.equal(
    (await planService.getExercise(owner, item.id)).exercise.id,
    item.exercise.id,
  );
  await assert.rejects(planService.getExercise(other, item.id), {
    status: 404,
  });
  await assert.rejects(planService.getExercise(owner, randomUUID()), {
    status: 404,
  });

  await assert.rejects(service.read(other, item.id), { status: 404 });
  const initial = await service.read(owner, item.id);
  assert.equal(initial.version, 0);
  assert.equal(initial.targets[0].sets[0].weightKg, null);
  const first = {
    ...initial.targets[0],
    sets: [
      { reps: 10, weightKg: 0 },
      { reps: 8, weightKg: 12.5 },
    ],
  };
  const second = {
    ...first,
    id: randomUUID(),
    sets: [{ reps: 12, weightKg: 15 }],
  };
  const request = {
    exerciseId: initial.exerciseId,
    version: 0,
    currentTargetId: first.id,
    targets: [first, second],
  };
  await service.save(owner, item.id, request);
  let saved = await service.read(owner, item.id);
  assert.equal(saved.version, 1);
  assert.equal(saved.currentTargetId, first.id);
  assert.equal(saved.targets[1].sessions, 0);
  assert.deepEqual(saved.targets[0].sets, first.sets);
  assert.equal(saved.targets[1].sets[0].weightKg, 15);
  assert.equal(
    (await planService.getWeek(owner)).days[0].sections[1].items[0].targetId,
    first.id,
  );
  assert.equal(
    (await planService.getWeek(owner)).days[0].sections[1].items[0].dose
      .targetSets[0].weightKg,
    '0',
  );
  await assert.rejects(service.save(owner, item.id, request), { status: 409 });
  const completed = await db.workout.create({
    data: {
      id: randomUUID(),
      userId: owner,
      planId: week.planId,
      sourceDayId: week.days[0].id,
      location: 'GYM',
      startedAt: new Date(),
      endedAt: new Date(),
      durationSeconds: 60,
      timeZone: 'UTC',
      payloadHash: 'target-edit-test',
      exercises: {
        create: {
          id: randomUUID(),
          exerciseId: initial.exerciseId,
          nameSnapshot: initial.name,
          muscleSnapshot: [],
          sectionName: 'MAIN',
          sectionPosition: 1,
          position: 1,
          loggingMethod: 'REPS_WEIGHT',
          stageId: first.id,
          targetSnapshot: first.sets,
          sets: {
            create: {
              id: randomUUID(),
              position: 1,
              targetReps: 10,
              targetWeightKg: 0,
              actualReps: 10,
              actualWeightKg: 0,
              doneAt: new Date(),
            },
          },
        },
      },
    },
    include: { exercises: { include: { sets: true } } },
  });
  const stage = await db.exerciseStage.findUniqueOrThrow({
    where: { id: first.id },
  });
  await db.exerciseSessionCredit.create({
    data: {
      workoutId: completed.id,
      progressId: stage.progressId,
      stageId: first.id,
      creditedAt: new Date(),
    },
  });
  const edited = {
    ...request,
    version: saved.version,
    targets: [
      {
        ...first,
        sessionsToStay: 6,
        sets: [
          { reps: 12, weightKg: null },
          { reps: 10, weightKg: 0 },
        ],
      },
      second,
    ],
  };
  await service.save(owner, item.id, edited);
  saved = await service.read(owner, item.id);
  assert.equal(saved.targets[0].id, first.id);
  assert.equal(saved.targets[0].sessions, 1);
  assert.equal(saved.targets[0].sessionsToStay, 6);
  assert.deepEqual(saved.targets[0].sets, edited.targets[0].sets);
  const retained = await db.workout.findUniqueOrThrow({
    where: { id: completed.id },
    include: { exercises: { include: { sets: true } } },
  });
  assert.deepEqual(retained.exercises[0].targetSnapshot, first.sets);
  assert.equal(retained.exercises[0].sets[0].targetWeightKg.toString(), '0');
  assert.equal(retained.exercises[0].sets[0].targetReps, 10);
  for (let i = 0; i < 5; i++) {
    const session = await db.workout.create({
      data: {
        id: randomUUID(),
        userId: owner,
        planId: week.planId,
        sourceDayId: week.days[0].id,
        location: 'GYM',
        startedAt: new Date(),
        endedAt: new Date(),
        durationSeconds: 60,
        timeZone: 'UTC',
        payloadHash: 'manual-progression-' + i,
      },
    });
    await db.exerciseSessionCredit.create({
      data: {
        workoutId: session.id,
        progressId: stage.progressId,
        stageId: first.id,
        creditedAt: new Date(),
      },
    });
  }
  const reached = await service.read(owner, item.id);
  assert.equal(reached.targets[0].sessions, 6);
  assert.equal(reached.currentTargetId, first.id);
  await service.save(owner, item.id, {
    ...edited,
    version: reached.version,
    currentTargetId: second.id,
  });
  saved = await service.read(owner, item.id);
  assert.equal(saved.currentTargetId, second.id);
  assert.equal(saved.targets[0].sessions, 6);
  assert.equal(saved.targets[1].sessions, 0);
  const historic = await db.workoutExercise.findUniqueOrThrow({
    where: { id: completed.exercises[0].id },
  });
  assert.equal(historic.stageId, first.id);
  assert.deepEqual(historic.targetSnapshot, first.sets);

  const before = await db.userExerciseProgress.count();
  await assert.rejects(service.save(other, item.id, request), { status: 404 });
  assert.equal(await db.userExerciseProgress.count(), before);
  const nextItem = items[1];
  const track = (await service.read(owner, nextItem.id)).track;
  const advance = { trackId: track.id, position: track.position };
  const results = await Promise.allSettled([
    service.advance(owner, nextItem.id, advance),
    service.advance(owner, nextItem.id, advance),
  ]);
  assert.equal(
    results.filter((result) => result.status === 'fulfilled').length,
    1,
  );
  assert.equal(
    results.find((result) => result.status === 'rejected').reason.status,
    409,
  );
  const updated = await service.read(owner, nextItem.id);
  assert.equal(updated.track.position, track.position + 1);
  assert.notEqual(updated.exerciseId, items[1].exercise.id);
  assert.equal(updated.targets[0].sets[0].weightKg, null);
  assert.deepEqual((await service.read(owner, item.id)).targets, saved.targets);
}

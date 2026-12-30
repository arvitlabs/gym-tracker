const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { spawn, execFileSync } = require('node:child_process');
const { resolve } = require('node:path');
const net = require('node:net');

const backend = resolve(__dirname, '..');

async function startApi(databaseUrl) {
  const listener = net.createServer();
  await new Promise((done) => listener.listen(0, '127.0.0.1', done));
  const { port } = listener.address();
  await new Promise((done) => listener.close(done));
  const api = spawn(process.execPath, ['dist/main.js'], {
    cwd: backend,
    env: {
      ...process.env,
      // Development signup accepts the fixed verification code.
      NODE_ENV: 'development',
      PORT: String(port),
      DATABASE_URL: databaseUrl,
    },
    stdio: 'ignore',
  });
  const base = `http://127.0.0.1:${port}/api`;
  for (let i = 0; i < 100; i++) {
    if ((await fetch(base + '/health').catch(() => null))?.ok) break;
    await new Promise((done) => setTimeout(done, 100));
  }
  const send = async (path, token, body) => {
    const response = await fetch(base + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Gym-Request': '1',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body && JSON.stringify(body),
    });
    return { status: response.status, ...(await response.json()) };
  };
  return { api, send };
}

function payload(week, day, change = {}) {
  const at = (minutes) =>
    new Date(Date.parse('2026-12-28T18:00:00.000Z') + minutes * 60000);
  return {
    id: randomUUID(),
    planId: week.planId,
    sourceDayId: day.id,
    location: 'GYM',
    startedAt: at(0).toISOString(),
    endedAt: at(60).toISOString(),
    durationSeconds: 3000,
    timeZone: 'Asia/Kolkata',
    exercises: day.sections.flatMap((section, sectionIndex) =>
      section.items
        .filter((item) => item.exercise)
        .map((item, index) => {
          const type = item.exercise.targetType;
          const method =
            section.name !== 'MAIN'
              ? 'DONE_ONLY'
              : type === 'WEIGHT_REPS'
                ? 'REPS_WEIGHT'
                : ['REPS', 'REPS_PER_SIDE'].includes(type)
                  ? 'REPS'
                  : 'DONE_ONLY';
          const count = item.dose?.targetSets?.length ?? item.dose?.sets ?? 1;
          return {
            id: randomUUID(),
            sourcePlanItemId: item.id,
            exerciseId: item.exercise.id,
            nameSnapshot: item.exercise.name,
            muscleSnapshot: item.exercise.targets,
            sectionName: section.name,
            sectionPosition: sectionIndex + 1,
            position: index + 1,
            targetType: type,
            trackStageId: item.stage?.id ?? null,
            progressionTargetId: item.targetId,
            targetSnapshot: item.dose,
            loggingMethod: method,
            doneAt: null,
            sets:
              method === 'DONE_ONLY'
                ? []
                : Array.from({ length: count }, (_, i) => ({
                    id: randomUUID(),
                    position: i + 1,
                    targetReps:
                      item.dose.targetSets?.[i].reps ??
                      item.dose.reps ??
                      item.dose.repMin,
                    targetWeightKg:
                      method === 'REPS_WEIGHT'
                        ? (item.dose.targetSets?.[i].weightKg ??
                          item.dose.weightKg ??
                          null)
                        : null,
                    actualReps: null,
                    actualWeightKg: null,
                    doneAt: null,
                  })),
          };
        }),
    ),
    ...change,
  };
}

// 18:29 and 18:31 UTC fall on either side of midnight in India.
function log(exercise, times, reps = 1) {
  exercise.sets.forEach((set, index) => {
    set.actualReps = reps;
    set.actualWeightKg = exercise.loggingMethod === 'REPS_WEIGHT' ? '0' : null;
    set.doneAt = times[index % times.length];
  });
  exercise.doneAt = times.at(-1);
}

test('workout upload is saved once, account-scoped and atomic', async () => {
  const url = process.env.TEST_DATABASE_URL;
  assert.match(new URL(url).pathname, /^\/gymtracker_test_[a-z0-9]+$/);
  process.env.DATABASE_URL = url;
  const {
    DatabaseService,
  } = require('../dist/infrastructure/database/database.module');
  const db = new DatabaseService();
  let api;
  try {
    if (!(await db.planTemplate.count({ where: { isPublished: true } })))
      execFileSync('npm', ['run', 'db:publish:five-day'], { cwd: backend });
    const started = await startApi(url);
    api = started.api;
    const { send } = started;
    const join = async () => {
      const phone =
        '+9198' + String(Math.floor(Math.random() * 1e8)).padStart(8, '0');
      const account = await send('/accounts/signup', null, {
        name: 'Tester',
        phone,
        password: randomUUID(),
        code: '000000',
      });
      assert.equal(account.success, true, JSON.stringify(account.error));
      const { userId, accessToken: token } = account.data;
      const plan = await send('/onboarding/plan', token, {
        heightCm: 175,
        weightKg: 70,
        age: 27,
        gender: 'Male',
        goal: 'BUILD_MUSCLE',
        experience: 'BEGINNER',
        location: 'GYM',
        trainingDays: 5,
        painAreas: [],
        postureConcerns: [],
        timeZone: 'Asia/Kolkata',
      });
      assert.equal(plan.success, true, JSON.stringify(plan.error));
      const week = (await send('/plans/active/week?schedule=true', token)).data;
      return { userId, token, week };
    };
    const [owner, other] = await Promise.all([join(), join()]);
    const day = owner.week.days[0];
    const upload = (body, token = owner.token) =>
      send('/workouts', token, body);
    const counts = async () => [
      await db.workout.count(),
      await db.workoutExercise.count(),
      await db.workoutSet.count(),
      await db.exerciseSessionCredit.count(),
      await db.userExerciseProgress.count(),
    ];

    // First upload, with an offline-started exercise split across midnight.
    const first = payload(owner.week, day);
    const main = first.exercises.filter((e) => e.sectionName === 'MAIN');
    const [complete, partial] = main.filter((e) => e.sets.length > 1);
    log(complete, ['2026-12-28T18:29:00.000Z', '2026-12-28T18:31:00.000Z']);
    log(partial, ['2026-12-28T18:40:00.000Z']);
    partial.sets.at(-1).doneAt = null;
    partial.doneAt = null;
    assert.equal(complete.progressionTargetId, null);
    const before = await counts();
    const results = await Promise.all([
      upload(first),
      upload(first),
      upload(first),
    ]);
    for (const result of results) assert.equal(result.status, 200);
    assert.deepEqual(results[1].data, results[0].data);
    assert.deepEqual(results[2].data, results[0].data);
    const sets = first.exercises.flatMap((e) => e.sets).length;
    const expected = [
      before[0] + 1,
      before[1] + first.exercises.length,
      before[2] + sets,
      before[3] + 1,
      before[4] + 1,
    ];
    assert.deepEqual(await counts(), expected);
    // Reordered keys are the same workout.
    const reordered = Object.fromEntries(Object.entries(first).reverse());
    assert.deepEqual((await upload(reordered)).data, results[0].data);

    const saved = await db.workout.findUniqueOrThrow({
      where: { id: first.id },
      include: {
        credits: true,
        exercises: { include: { sets: { orderBy: { position: 'asc' } } } },
      },
    });
    assert.equal(saved.userId, owner.userId);
    // Compare the stored instant, not Prisma's own round trip.
    const [{ epoch }] =
      await db.$queryRaw`SELECT extract(epoch FROM "startedAt")::float8 AS epoch FROM "Workout" WHERE id = ${first.id}::uuid`;
    assert.equal(epoch * 1000, Date.parse(first.startedAt));
    const savedComplete = saved.exercises.find((e) => e.id === complete.id);
    assert.deepEqual(
      savedComplete.sets
        .slice(0, 2)
        .map((set) => set.activityDate.toISOString().slice(0, 10)),
      ['2026-12-28', '2026-12-29'],
    );
    assert.equal(savedComplete.sets[0].actualReps, 1);
    assert.equal(savedComplete.sets[0].actualWeightKg?.toString(), '0');
    assert.deepEqual(savedComplete.muscleSnapshot, complete.muscleSnapshot);
    assert.equal(saved.credits[0].stageId, savedComplete.stageId);
    const progression = (
      await send(
        `/plans/active/items/${complete.sourcePlanItemId}/progression`,
        owner.token,
      )
    ).data;
    assert.equal(progression.currentTargetId, savedComplete.stageId);
    assert.equal(progression.targets[0].sessions, 1);

    // Changed content and foreign IDs conflict without touching the original.
    assert.equal((await upload({ ...first, durationSeconds: 1 })).status, 409);
    assert.equal(
      (
        await upload(
          payload(other.week, other.week.days[0], { id: first.id }),
          other.token,
        )
      ).status,
      409,
    );
    const reusedSet = payload(owner.week, day);
    reusedSet.exercises.find((e) => e.sets.length).sets[0].id =
      complete.sets[0].id;
    assert.equal((await upload(reusedSet)).status, 409);
    assert.deepEqual(await counts(), expected);

    // Invalid references and activity.
    const invalid = (edit) => {
      const body = payload(owner.week, day);
      const weighted = body.exercises.find(
        (e) => e.loggingMethod === 'REPS_WEIGHT',
      );
      log(weighted, ['2026-12-28T18:10:00.000Z']);
      edit(body, weighted);
      return body;
    };
    const cases = {
      'foreign plan': (b) => (b.planId = other.week.planId),
      'foreign day': (b) => (b.sourceDayId = other.week.days[0].id),
      'another day': (b) => (b.sourceDayId = owner.week.days[1].id),
      'unavailable location': (b) => (b.location = 'HOME'),
      'missing exercise': (b) => b.exercises.pop(),
      'wrong exercise': (b, e) => (e.exerciseId = partial.exerciseId),
      'wrong stage': (b, e) => (e.trackStageId = partial.trackStageId),
      'target of another exercise': (b) =>
        (b.exercises.find(
          (e) => e.exerciseId === partial.exerciseId,
        ).progressionTargetId = savedComplete.stageId),
      'ends before start': (b) => (b.endedAt = '2026-12-28T17:00:00.000Z'),
      'future date': (b) => (b.endedAt = '2126-12-28T17:00:00.000Z'),
      'unknown time zone': (b) => (b.timeZone = 'Mars/Base'),
      'negative weight': (b, e) => (e.sets[0].actualWeightKg = '-1'),
      'zero reps': (b, e) => (e.sets[0].actualReps = 0),
      'logged without reps': (b, e) => (e.sets[0].actualReps = null),
      'done without sets logged': (b, e) => (e.sets[0].doneAt = null),
      'set outside workout': (b, e) =>
        (e.sets[0].doneAt = '2026-12-28T20:00:00.000Z'),
      'duplicate position': (b) =>
        (b.exercises[1].position = b.exercises[0].position),
      'too many sets': (b, e) =>
        (e.sets = Array.from({ length: 31 }, (_, i) => ({
          ...e.sets[0],
          id: randomUUID(),
          position: i + 1,
        }))),
      'omitted field': (b) => delete b.exercises[0].doneAt,
    };
    for (const [name, edit] of Object.entries(cases))
      assert.equal((await upload(invalid(edit))).status, 400, name);
    const foreignTarget = payload(other.week, other.week.days[0]);
    foreignTarget.exercises.find(
      (e) => e.exerciseId === complete.exerciseId,
    ).progressionTargetId = savedComplete.stageId;
    assert.equal((await upload(foreignTarget, other.token)).status, 400);
    assert.equal((await upload(payload(owner.week, day), 'bad')).status, 401);
    assert.deepEqual(await counts(), expected);

    // A failed last write leaves no part of the workout behind.
    await db.$executeRaw`ALTER TABLE "ExerciseSessionCredit" ADD CONSTRAINT test_reject_credit CHECK (false) NOT VALID`;
    const interrupted = invalid(() => {});
    try {
      assert.equal((await upload(interrupted)).status, 500);
      assert.deepEqual(await counts(), expected);
    } finally {
      await db.$executeRaw`ALTER TABLE "ExerciseSessionCredit" DROP CONSTRAINT test_reject_credit`;
    }
    assert.equal((await upload(interrupted)).status, 200);

    // A late upload survives a plan reset and credits the matching saved target.
    const late = payload(owner.week, day);
    const again = late.exercises.find(
      (e) => e.exerciseId === complete.exerciseId,
    );
    log(again, ['2026-12-28T18:15:00.000Z']);
    const mismatched = payload(owner.week, day);
    const changed = mismatched.exercises.find(
      (e) => e.exerciseId === complete.exerciseId,
    );
    changed.targetSnapshot = { sets: changed.sets.length, reps: 999 };
    log(changed, ['2026-12-28T18:15:00.000Z']);
    assert.equal(
      (
        await send('/plans/active/reset', owner.token, {
          planId: owner.week.planId,
          version: owner.week.version,
        })
      ).status < 300,
      true,
    );
    const creditsFor = (workoutId) =>
      db.exerciseSessionCredit.findMany({ where: { workoutId } });
    assert.equal((await upload(late)).status, 200);
    assert.equal((await creditsFor(late.id))[0].stageId, savedComplete.stageId);
    assert.equal((await upload(mismatched)).status, 200);
    assert.deepEqual(await creditsFor(mismatched.id), []);
  } finally {
    api?.kill();
    await db.$disconnect();
  }
});

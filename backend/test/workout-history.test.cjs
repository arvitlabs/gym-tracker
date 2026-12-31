const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const {
  log,
  payload,
  prepareDatabase,
  startApi,
} = require('./support/workouts.cjs');

test('workout history is paged newest first, account-scoped and uses recorded targets', async () => {
  const url = process.env.TEST_DATABASE_URL;
  assert.match(new URL(url).pathname, /^\/gymtracker_test_[a-z0-9]+$/);
  process.env.DATABASE_URL = url;
  const {
    DatabaseService,
  } = require('../dist/infrastructure/database/database.module');
  const db = new DatabaseService();
  let api;
  try {
    await prepareDatabase(db);
    const started = await startApi(url);
    api = started.api;
    const { send, join } = started;
    const [owner, other] = await Promise.all([join(), join()]);
    const history = (token, before) =>
      send('/workouts' + (before ? '?before=' + before : ''), token);
    assert.deepEqual((await history(owner.token)).data, {
      workouts: [],
      next: null,
    });

    const day = owner.week.days[0];
    const at = (days) => {
      const start = Date.parse('2026-11-01T10:00:00.000Z') + days * 86400000;
      return {
        startedAt: new Date(start).toISOString(),
        endedAt: new Date(start + 3600000).toISOString(),
      };
    };
    const save = async (body, token = owner.token) => {
      const result = await send('/workouts', token, body);
      assert.equal(result.status, 200, JSON.stringify(result.error));
      return body.id;
    };

    // Targets of 3 × 10 at 40 kg, unless a case changes what was logged.
    const results = payload(owner.week, day, at(40));
    const main = results.exercises.filter((e) => e.sectionName === 'MAIN');
    const weighted = main.filter((e) => e.loggingMethod === 'REPS_WEIGHT');
    const [hit, light, unset] = weighted;
    const done = results.startedAt;
    const target = (exercise, weightKg) => {
      exercise.targetSnapshot = {
        targetSets: exercise.sets.map(() => ({ reps: 10, weightKg })),
      };
      log(exercise, [done], 10);
    };
    target(hit, '40');
    target(light, '40');
    target(unset, null);
    for (const set of hit.sets) set.actualWeightKg = '40';
    for (const set of light.sets) set.actualWeightKg = '39.5';
    // Logging a warm-up must not change the main totals.
    results.exercises[0].doneAt = done;
    await save(results);
    const [entry] = (await history(owner.token)).data.workouts;
    assert.deepEqual(entry, {
      id: results.id,
      focus: day.focus,
      location: 'GYM',
      startedAt: results.startedAt,
      timeZone: 'Asia/Kolkata',
      durationSeconds: 3000,
      mainExercises: main.length,
      completed: 3,
      targetsHit: 2,
    });

    // The detail keeps what was recorded, whatever changes later.
    await db.exercise.update({
      where: { id: hit.exerciseId },
      data: { name: 'Renamed later' },
    });
    const { data: detail } = await send('/workouts/' + results.id, owner.token);
    assert.deepEqual(
      detail.sections.map((section) => section.name),
      ['WARMUP', 'MAIN', 'COOLDOWN'],
    );
    assert.equal(
      detail.sections.flatMap((section) => section.items).length,
      results.exercises.length,
    );
    const shown = detail.sections[1].items.find((item) => item.id === hit.id);
    assert.equal(shown.nameSnapshot, hit.nameSnapshot);
    assert.deepEqual(shown.muscleSnapshot, hit.muscleSnapshot);
    assert.deepEqual(shown.targetSnapshot, hit.targetSnapshot);
    assert.deepEqual(shown.sets[0], {
      id: hit.sets[0].id,
      position: 1,
      actualReps: 10,
      actualWeightKg: '40',
      doneAt: done,
    });
    const foreign = await send('/workouts/' + results.id, other.token);
    const missing = await send('/workouts/' + randomUUID(), owner.token);
    assert.equal(foreign.status, 404);
    assert.deepEqual(foreign, missing);
    assert.equal((await send('/workouts/nope', owner.token)).status, 400);

    // One missing rep is below target even though every set was logged.
    const short = payload(owner.week, day, at(41));
    const missed = short.exercises.find((e) => e.exerciseId === hit.exerciseId);
    target(missed, '40');
    for (const set of missed.sets) set.actualWeightKg = '60';
    for (const set of missed.sets) set.doneAt = short.startedAt;
    missed.doneAt = short.startedAt;
    missed.sets.at(-1).actualReps = 9;
    await save(short);
    const latest = (await history(owner.token)).data.workouts[0];
    assert.deepEqual(
      [latest.id, latest.completed, latest.targetsHit],
      [short.id, 1, 0],
    );

    // 45 workouts in total, uploaded out of order, three at the same moment.
    const ids = [results.id, short.id];
    const days = [0, 0, 0, ...Array.from({ length: 40 }, (_, i) => i % 38)];
    await Promise.all(
      days
        .reverse()
        .map(async (n) =>
          ids.push(await save(payload(owner.week, day, at(n)))),
        ),
    );
    const theirs = await save(
      payload(other.week, other.week.days[0], at(50)),
      other.token,
    );
    const pages = [];
    let before;
    do {
      const { data } = await history(owner.token, before);
      pages.push(data.workouts);
      before = data.next;
    } while (before);
    assert.deepEqual(
      pages.map((page) => page.length),
      [20, 20, 5],
    );
    const all = pages.flat();
    assert.deepEqual(all.map((w) => w.id).sort(), ids.sort());
    const times = all.map((w) => w.startedAt);
    assert.deepEqual(times, [...times].sort().reverse());

    // Another account sees only its own, and cannot page from someone else's.
    assert.deepEqual(
      (await history(other.token)).data.workouts.map((w) => w.id),
      [theirs],
    );
    assert.equal((await history(owner.token, theirs)).status, 400);
    assert.equal((await history(owner.token, 'not-an-id')).status, 400);
    assert.equal((await history('bad')).status, 401);
  } finally {
    api?.kill();
    await db.$disconnect();
  }
});

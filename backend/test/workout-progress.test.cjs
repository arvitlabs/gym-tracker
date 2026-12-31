const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  payload,
  prepareDatabase,
  startApi,
} = require('./support/workouts.cjs');

test('a local date begins at that zone’s midnight, also when clocks change', () => {
  const {
    startOfDay,
  } = require('../dist/features/workout/helpers/progress-periods');
  const cases = [
    ['2026-12-07', 'Asia/Calcutta', '2026-12-06T18:30:00.000Z'],
    ['2026-12-07', 'Asia/Kolkata', '2026-12-06T18:30:00.000Z'],
    ['2026-12-07', 'UTC', '2026-12-07T00:00:00.000Z'],
    ['2026-03-08', 'America/New_York', '2026-03-08T05:00:00.000Z'],
    ['2026-03-09', 'America/New_York', '2026-03-09T04:00:00.000Z'],
    ['2026-11-02', 'America/New_York', '2026-11-02T05:00:00.000Z'],
    ['2026-12-07', 'Pacific/Kiritimati', '2026-12-06T10:00:00.000Z'],
  ];
  for (const [date, zone, expected] of cases)
    assert.equal(startOfDay(date, zone).toISOString(), expected, zone + date);
});

test('progress counts local workout days with the target of each period', async () => {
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
    // The plan starts on Wednesday, November 18, 2026 in India.
    await db.plan.updateMany({
      where: { userId: owner.userId },
      data: { activatedAt: new Date('2026-11-18T06:00:00.000Z') },
    });
    const read = async (today, account = owner) => {
      const result = await send(
        `/workouts/progress?today=${today}&timeZone=Asia/Calcutta`,
        account.token,
      );
      assert.equal(result.status, 200, JSON.stringify(result.error));
      return result.data;
    };
    const day = owner.week.days[0];
    // Logs one set of the first main exercises at the given times.
    const save = async (startedAt, endedAt, times) => {
      const body = payload(owner.week, day, { startedAt, endedAt });
      const main = body.exercises.filter((e) => e.sectionName === 'MAIN');
      assert.equal(main.length, 5);
      times.forEach((time, index) => {
        const exercise = main[index];
        if (!exercise.sets.length) return (exercise.doneAt = time);
        const [set] = exercise.sets;
        set.actualReps = 1;
        if (exercise.loggingMethod === 'REPS_WEIGHT') set.actualWeightKg = '0';
        set.doneAt = time;
        if (exercise.sets.length === 1) exercise.doneAt = time;
      });
      const result = await send('/workouts', owner.token, body);
      assert.equal(result.status, 200, JSON.stringify(result.error));
      return body;
    };
    const at = (date, time) => `${date}T${time}:00.000Z`;
    const simple = (date, count) =>
      save(
        at(date, '10:00'),
        at(date, '11:00'),
        Array.from({ length: count }, () => at(date, '10:30')),
      );
    await simple('2026-11-24', 3); // Tuesday of last week: 3 of 5 counts.
    await simple('2026-11-25', 2); // 2 of 5 does not.
    await simple('2026-12-01', 4);
    await simple('2026-12-01', 5); // A second workout on the same date.
    // Monday 18:30 UTC is midnight in India: 3 before it, 2 after.
    await save(at('2026-12-07', '17:30'), at('2026-12-07', '19:30'), [
      at('2026-12-07', '18:00'),
      at('2026-12-07', '18:10'),
      at('2026-12-07', '18:20'),
      at('2026-12-07', '18:40'),
      at('2026-12-07', '18:50'),
    ]);
    assert.deepEqual(await read('2026-12-03'), {
      days: ['2026-11-24', '2026-12-01'],
      weekTarget: 5,
      monthTarget: 20,
      lastWeekTarget: 5,
      finishedToday: [],
      doneThisWeek: [day.id],
    });
    const december = await read('2026-12-08');
    // Last week began in November, so its days are included.
    assert.deepEqual(december.days, ['2026-12-01', '2026-12-07']);
    assert.equal(december.finishedToday.length, 1);
    assert.equal(december.finishedToday[0].sourceDayId, day.id);
    // Last week's workouts are not done this week. The one across Monday is.
    assert.deepEqual(december.doneThisWeek, [day.id]);
    assert.deepEqual((await read('2026-11-19')).doneThisWeek, []);
    // One of the main exercises is too little for this week's plan day.
    const second = owner.week.days[1];
    const small = payload(owner.week, second, {
      startedAt: at('2026-12-08', '03:00'),
      endedAt: at('2026-12-08', '04:00'),
    });
    const [first] = small.exercises.filter((e) => e.sectionName === 'MAIN');
    if (first.sets.length) {
      const [set] = first.sets;
      set.actualReps = 1;
      if (first.loggingMethod === 'REPS_WEIGHT') set.actualWeightKg = '0';
      set.doneAt = at('2026-12-08', '03:30');
      if (first.sets.length === 1) first.doneAt = set.doneAt;
    } else first.doneAt = at('2026-12-08', '03:30');
    assert.equal((await send('/workouts', owner.token, small)).status, 200);
    const tuesday = await read('2026-12-08');
    assert.equal(tuesday.finishedToday.length, 2);
    assert.deepEqual(tuesday.doneThisWeek, [day.id]);
    // A late upload counts on the date it was recorded.
    await simple('2026-12-02', 3);
    assert.deepEqual((await read('2026-12-08')).days, [
      '2026-12-01',
      '2026-12-02',
      '2026-12-07',
    ]);
    // The plan began mid-week, so the week before it has no target.
    assert.equal((await read('2026-11-19')).lastWeekTarget, null);

    // A replacement plan does not change the target of an earlier week.
    const template = await db.planTemplate.findFirstOrThrow({
      where: { isPublished: true },
    });
    const shorter = await db.planTemplate.create({
      data: {
        key: 'TEST_4DAY',
        version: 1,
        location: template.location,
        trainingDays: 4,
      },
    });
    const replacedAt = new Date('2026-12-08T06:00:00.000Z');
    await db.plan.updateMany({
      where: { userId: owner.userId },
      data: { status: 'ARCHIVED', archivedAt: replacedAt },
    });
    await db.plan.create({
      data: {
        userId: owner.userId,
        templateId: shorter.id,
        activatedAt: replacedAt,
      },
    });
    const replaced = await read('2026-12-08');
    assert.deepEqual(
      [replaced.weekTarget, replaced.monthTarget, replaced.lastWeekTarget],
      [4, 16, 5],
    );
    const stranger = await read('2026-12-08', other);
    assert.deepEqual([stranger.days, stranger.doneThisWeek], [[], []]);
    for (const query of [
      'today=2027-02-30&timeZone=UTC',
      'today=2026-12-08&timeZone=Mars/Base',
      'today=2026-12-08',
    ])
      assert.equal(
        (await send('/workouts/progress?' + query, owner.token)).status,
        400,
        query,
      );
  } finally {
    api?.kill();
    await db.$disconnect();
  }
});

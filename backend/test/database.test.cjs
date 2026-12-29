const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Client } = require('pg');
const { randomUUID } = require('node:crypto');
require('dotenv').config({ path: 'backend/.env', quiet: true });

// Run only against a separately created test database; never fall back to DATABASE_URL.
const url = process.env.TEST_DATABASE_URL;
async function connectTestDatabase() {
  assert.ok(url, 'Set TEST_DATABASE_URL to a dedicated test database');
  const target = new URL(url);
  const dev = new URL(process.env.DATABASE_URL);
  assert.notEqual(
    target.pathname,
    dev.pathname,
    'Test and development database names must differ',
  );
  assert.match(
    target.pathname,
    /^\/gymtracker_test_[a-z0-9]+$/,
    'Use a disposable gymtracker_test_* database',
  );
  const db = new Client({ connectionString: url });
  await db.connect();
  return db;
}

test('database enforces one active plan and rolls back invalid day swaps', async () => {
  const db = await connectTestDatabase();
  try {
    await db.query('BEGIN');
    const [user, template, plan, day1, day2] = Array.from({ length: 5 }, () =>
      randomUUID(),
    );
    await db.query(
      'INSERT INTO "User" (id, phone, name, "securityStamp", "passwordHash") VALUES ($1,$2,$3,$4,$5)',
      [user, randomUUID().slice(0, 16), 'Test', randomUUID(), 'unused'],
    );
    await db.query(
      'INSERT INTO "PlanTemplate" (id, key, version, experience, location, "trainingDays") VALUES ($1,$2,1,\'BEGINNER\',\'GYM\',4)',
      [template, randomUUID()],
    );
    await db.query(
      'INSERT INTO "Plan" (id,"userId","templateId") VALUES ($1,$2,$3)',
      [plan, user, template],
    );
    await db.query('SAVEPOINT second_plan');
    await assert.rejects(
      db.query(
        'INSERT INTO "Plan" (id,"userId","templateId") VALUES ($1,$2,$3)',
        [randomUUID(), user, template],
      ),
      { code: '23505' },
    );
    await db.query('ROLLBACK TO SAVEPOINT second_plan');
    await db.query(
      "INSERT INTO \"PlanDay\" (id,\"planId\",position,focus,weekday) VALUES ($1,$3,1,'A','MONDAY'),($2,$3,2,'B','TUESDAY')",
      [day1, day2, plan],
    );
    const workout = randomUUID();
    await db.query(
      `INSERT INTO "Workout" (id,"userId","planId","sourceDayId","location","startedAt","endedAt","durationSeconds","timeZone","payloadHash") VALUES ($1,$2,$3,$4,'GYM',now(),now(),0,'UTC','test')`,
      [workout, user, plan, day1],
    );
    await db.query('SAVEPOINT history');
    await assert.rejects(
      db.query('DELETE FROM "PlanDay" WHERE id=$1', [day1]),
      (error) => ['23503', '23001'].includes(error.code),
    );
    await db.query('ROLLBACK TO SAVEPOINT history');
    await db.query('SAVEPOINT swap');
    await assert.rejects(
      db.query('UPDATE "PlanDay" SET weekday=\'TUESDAY\' WHERE id=$1', [day1]),
      { code: '23505' },
    );
    await db.query('ROLLBACK TO SAVEPOINT swap');
    const result = await db.query(
      'SELECT weekday FROM "PlanDay" WHERE "planId"=$1 ORDER BY position',
      [plan],
    );
    assert.deepEqual(
      result.rows.map((r) => r.weekday),
      ['MONDAY', 'TUESDAY'],
    );
  } finally {
    await db.query('ROLLBACK');
    await db.end();
  }
});

test('Monday groups share a main section and cannot use a Tuesday group', async () => {
  const db = await connectTestDatabase();
  try {
    await db.query('BEGIN');
    const [template, monday, tuesday, chest, abs, back, main] = Array.from(
      { length: 7 },
      () => randomUUID(),
    );
    await db.query(
      `INSERT INTO "PlanTemplate" (id, key, version, location, "trainingDays")
       VALUES ($1,$2,1,'GYM',5)`,
      [template, randomUUID()],
    );
    await db.query(
      `INSERT INTO "PlanTemplateDay" (id,"templateId",position,weekday)
       VALUES ($1,$3,1,'MONDAY'),($2,$3,2,'TUESDAY')`,
      [monday, tuesday, template],
    );
    await db.query(
      `INSERT INTO "PlanTemplateGroup" (id,"dayId",position,focus)
       VALUES ($1,$4,1,'Chest'),($2,$4,2,'Abs'),($3,$5,1,'Back')`,
      [chest, abs, back, monday, tuesday],
    );
    await db.query(
      `INSERT INTO "PlanTemplateSection" (id,"dayId",position,name)
       VALUES ($1,$2,2,'MAIN')`,
      [main, monday],
    );
    const addItem = (group, position) =>
      db.query(
        `INSERT INTO "PlanItem" (id,"sectionId","dayId","groupId",position,type,"cueText")
       VALUES ($1,$2,$3,$4,$5,'CUE','Test')`,
        [randomUUID(), main, monday, group, position],
      );
    await addItem(chest, 1);
    await addItem(abs, 2);
    await addItem(null, 3);
    await assert.rejects(addItem(back, 4), { code: '23503' });
  } finally {
    await db.query('ROLLBACK');
    await db.end();
  }
});

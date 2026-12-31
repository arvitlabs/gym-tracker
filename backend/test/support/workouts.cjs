const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { spawn, execFileSync } = require('node:child_process');
const { resolve } = require('node:path');
const net = require('node:net');

const backend = resolve(__dirname, '../..');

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
  return { api, base, send, join };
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

async function prepareDatabase(db) {
  if (!(await db.planTemplate.count({ where: { isPublished: true } })))
    execFileSync('npm', ['run', 'db:publish:five-day'], { cwd: backend });
}

module.exports = { log, payload, prepareDatabase, startApi };

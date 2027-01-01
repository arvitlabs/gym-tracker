const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { prepareDatabase, startApi } = require('./support/workouts.cjs');
const {
  media,
} = require('../../docs/app-plan/epic-3/data/seeds/exercise-media/exercise-media-v1.json');

test('exercise media comes from its data file, whatever the source', async () => {
  const url = process.env.TEST_DATABASE_URL;
  assert.match(new URL(url).pathname, /^\/gymtracker_test_[a-z0-9]+$/);
  process.env.DATABASE_URL = url;
  const {
    DatabaseService,
  } = require('../dist/infrastructure/database/database.module');
  const db = new DatabaseService();
  let api;
  const seed = () =>
    execFileSync('npm', ['run', 'db:seed:five-day'], {
      cwd: require('node:path').join(__dirname, '..'),
      env: { ...process.env, DATABASE_URL: url },
    });
  try {
    await prepareDatabase(db);
    const started = await startApi(url);
    api = started.api;
    const { send, join } = started;
    const account = await join();
    const exercises = async () => {
      const { data } = await send(
        '/plans/active/week?schedule=true',
        account.token,
      );
      return data.days
        .flatMap((day) => day.sections)
        .flatMap((section) => section.items)
        .filter((item) => item.exercise);
    };
    assert.equal(await db.exerciseMedia.count(), media.length);
    const item = (await exercises()).find(
      (entry) => entry.exercise.media.length === 2,
    );
    const [clip, guide] = item.exercise.media;
    assert.deepEqual(
      [clip.purpose, clip.format, guide.purpose, guide.format, guide.source],
      ['MOVEMENT', 'VIDEO', 'GUIDE', 'LINK', 'MuscleWiki'],
    );
    const detail = await send('/plans/active/items/' + item.id, account.token);
    assert.deepEqual(detail.data.exercise.media, item.exercise.media);

    // Another source is only another row.
    const exerciseId = item.exercise.id;
    const where = { exerciseId, purpose: 'GUIDE' };
    await db.exerciseMedia.updateMany({
      where,
      data: {
        source: 'Our videos',
        format: 'VIDEO',
        url: 'https://cdn.example.test/press.mp4',
        credit: 'Filmed by us',
      },
    });
    const changed = (await exercises()).find((entry) => entry.id === item.id);
    assert.equal(changed.exercise.media[1].source, 'Our videos');
    assert.equal(changed.exercise.media[1].credit, 'Filmed by us');

    // The plan is published, and the seed still restores the media file.
    seed();
    const restored = (await exercises()).find((entry) => entry.id === item.id);
    assert.deepEqual(restored.exercise.media, item.exercise.media);
    assert.equal(await db.exerciseMedia.count(), media.length);

    for (const unsafe of [
      'javascript:alert(1)',
      'http://example.test/a.mp4',
      '//example.test/a.mp4',
      '/\\example.test/a.mp4',
    ])
      for (const field of ['url', 'posterUrl', 'creditUrl'])
        await assert.rejects(
          db.exerciseMedia.updateMany({ where, data: { [field]: unsafe } }),
          /ExerciseMedia_safe_urls/,
          field + unsafe,
        );
  } finally {
    api?.kill();
    await db.$disconnect();
  }
});

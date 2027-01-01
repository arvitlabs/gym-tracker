const { existsSync } = require('node:fs');
const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { goOffline, mockReads, mockWorkouts } = require('./support/reads.cjs');
const {
  media: mediaFile,
} = require('../../docs/app-plan/epic-3/data/seeds/exercise-media/exercise-media-v1.json');
/* global document */

test.use({ timezoneId: 'UTC' });

const image =
  '<svg xmlns="http://www.w3.org/2000/svg" width="540" height="540"><circle cx="270" cy="270" r="200" fill="red"/></svg>';
const entry = (values) => ({
  posterUrl: null,
  credit: null,
  creditUrl: null,
  note: null,
  ...values,
});
const clip = entry({
  purpose: 'MOVEMENT',
  format: 'IMAGE',
  url: 'https://clips.example.test/press.gif',
  source: 'Any clips',
});
const link = entry({
  purpose: 'GUIDE',
  format: 'LINK',
  url: 'https://videos.example.test/press',
  source: 'Any videos',
});

async function openGuide(page, media) {
  await page.clock.setFixedTime(new Date('2027-01-04T12:00:00Z'));
  await mockReads(page);
  await mockWorkouts(page);
  await page.route('**/api/accounts/*', (route) =>
    route.fulfill({
      json: {
        success: true,
        data: {
          userId: 'media-account',
          name: 'Alex',
          destination: '/home',
          accessToken: 'test-access',
        },
      },
    }),
  );
  const item = {
    id: 'press-slot',
    targetId: 'target',
    exercise: {
      id: 'press',
      name: 'Machine chest press',
      targetType: 'WEIGHT_REPS',
      instructions: ['Press smoothly.'],
      commonMistakes: [],
      targets: [],
      media,
    },
    dose: { targetSets: [{ reps: 10, weightKg: '12.5' }] },
    stage: null,
  };
  const week = {
    planId: 'plan',
    version: 1,
    location: 'GYM',
    days: [
      {
        id: 'day-1',
        weekday: 'MONDAY',
        position: 1,
        focus: 'Chest',
        sections: [{ id: 'main', name: 'MAIN', items: [item] }],
      },
    ],
  };
  await page.route('**/api/plans/active/week?schedule=true', (route) =>
    route.fulfill({ json: { success: true, data: week } }),
  );
  await page.route('**/api/plans/active/items/press-slot', (route) =>
    route.fulfill({
      json: {
        success: true,
        data: { ...item, focus: 'Chest', section: 'MAIN' },
      },
    }),
  );
  await page.route('https://clips.example.test/*', (route) =>
    route.fulfill({ contentType: 'image/svg+xml', body: image }),
  );
  await page.goto('/home');
  await expect(page.getByRole('heading', { name: 'Chest' })).toBeVisible();
  await page.goto('/plan/exercises/press-slot');
  await expect(page.getByText('Press smoothly.')).toBeVisible();
}

test('clips and links show from any source, with their note and credit', async ({
  page,
}) => {
  await openGuide(page, [
    {
      ...clip,
      note: 'Shown with a barbell.',
      credit: 'Clip by Any clips, CC BY 4.0',
      creditUrl: 'https://clips.example.test/license',
    },
    link,
  ]);
  const shown = page.getByRole('img', {
    name: 'Movement clip: Machine chest press',
  });
  await expect(shown).toBeVisible();
  await expect(page.getByText('Shown with a barbell.')).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Clip by Any clips, CC BY 4.0' }),
  ).toHaveAttribute('href', 'https://clips.example.test/license');
  const watch = page.getByRole('link', { name: /Watch on Any videos/ });
  await expect(watch).toHaveAttribute('href', link.url);
  await expect(watch).toHaveAttribute('target', '_blank');
  await expect(watch).toHaveAttribute('rel', 'noreferrer');
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    // The whole clip fits in its frame.
    expect(
      await shown.evaluate(
        (element) =>
          element.clientHeight <= element.parentElement.clientHeight &&
          element.clientWidth <= element.parentElement.clientWidth,
      ),
    ).toBe(true);
  }
  await goOffline(page);
  await expect(
    page.getByText('Video on Any videos · Needs a connection'),
  ).toBeVisible();
  await expect(watch).toHaveCount(0);
});

test('a full video hosted anywhere plays in the app with controls', async ({
  page,
}) => {
  const video = { ...link, format: 'VIDEO', url: '/media/none.mp4' };
  await page.route('**/media/none.mp4', () => {});
  await openGuide(page, [video]);
  await expect(page.locator('video[controls]')).toHaveAttribute(
    'aria-label',
    'Video: Machine chest press',
  );
});

test('an exercise without media says that its video is pending', async ({
  page,
}) => {
  await openGuide(page, []);
  await expect(page.getByText('Video link pending')).toBeVisible();
  await expect(page.locator('video, img')).toHaveCount(0);
});

test('a clip that cannot load or does not exist never blocks logging', async ({
  page,
}) => {
  await openGuide(page, [
    { ...clip, url: 'https://broken.example.test/press.gif' },
    link,
  ]);
  await expect(page.getByText('This clip could not load')).toBeVisible();
  await page.goto('/home');
  await page.getByRole('button', { name: 'Start workout' }).click();
  await expect(page.getByText('This clip could not load')).toBeVisible();
  await page.getByRole('spinbutton', { name: 'Set 1 reps' }).fill('8');
  await page.getByRole('button', { name: 'Log set 1' }).click();
  await expect(page.getByText('This clip could not load')).toBeVisible();
});

test('a movement video waits for Play with reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/media/exercises/press.mp4', () => {});
  await openGuide(page, [
    { ...clip, format: 'VIDEO', url: '/media/exercises/press.mp4' },
  ]);
  const video = page.locator('video');
  await expect(video).not.toHaveAttribute('autoplay');
  await expect(video).toHaveAttribute('loop');
  await expect(page.getByRole('button', { name: 'Play clip' })).toBeVisible();
});

test('every hosted clip in the media file exists', () => {
  const files = mediaFile
    .flatMap(({ url, posterUrl }) => [url, posterUrl])
    .filter((url) => url?.startsWith('/'));
  expect(files.length).toBeGreaterThan(0);
  for (const file of files)
    expect(existsSync(path.join(__dirname, '../public', file)), file).toBe(
      true,
    );
});

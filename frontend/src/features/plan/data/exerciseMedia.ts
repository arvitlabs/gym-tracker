import type { Week } from './week';

/** A clip or video of an exercise, from any source. */
export type ExerciseMedia = {
  purpose: 'MOVEMENT' | 'GUIDE';
  format: 'VIDEO' | 'IMAGE' | 'LINK';
  url: string;
  posterUrl: string | null;
  source: string;
  credit: string | null;
  creditUrl: string | null;
  note: string | null;
};

/** The server lists the preferred entry of each purpose first. */
export function preferredMedia(
  media: ExerciseMedia[] | undefined,
  purpose: ExerciseMedia['purpose'],
) {
  return media?.find((entry) => entry.purpose === purpose);
}

// The service worker answers from the same cache. See vite.config.ts.
const cacheName = 'exercise-media';

async function saveFile(cache: Cache, url: string) {
  if (await cache.match(url, { ignoreVary: true })) return;
  const response = await fetch(url);
  // A missing file can come back as the app's own page.
  if (
    response.status === 200 &&
    /^(video|image)\//.test(response.headers.get('Content-Type') ?? '')
  )
    await cache.put(url, response);
}

async function save(week: Week) {
  const urls = new Set<string>();
  for (const day of week.days)
    for (const section of day.sections)
      for (const item of section.items) {
        if (!('exercise' in item)) continue;
        const clip = preferredMedia(item.exercise.media, 'MOVEMENT');
        if (!clip || clip.format === 'LINK') continue;
        urls.add(clip.url);
        if (clip.posterUrl) urls.add(clip.posterUrl);
      }
  if (!urls.size) return;
  const cache = await caches.open(cacheName);
  // A clip that cannot be saved still plays online and is tried again later.
  await Promise.allSettled([...urls].map((url) => saveFile(cache, url)));
}

let saving: Promise<void> | null = null;

/** Keep the plan's movement clips on the phone. Never blocks or fails the plan. */
export function saveClips(week: Week) {
  if (!('caches' in window)) return;
  saving ??= save(week)
    .catch(() => undefined)
    .finally(() => {
      saving = null;
    });
}

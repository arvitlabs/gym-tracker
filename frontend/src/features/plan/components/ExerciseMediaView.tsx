import { useRef, useState } from 'react';
import { ExternalLink, ImageOff, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useOnlineStatus } from '@/hooks/useConnection';
import { cn } from '@/lib/utils';
import type { ExerciseMedia } from '../data/exerciseMedia';

const frame =
  'relative grid h-52 place-items-center overflow-hidden rounded-[20px] border border-workout-border';

// Out of the flow, so the file's own size cannot stretch the frame and crop it.
const fit = 'absolute inset-0 size-full object-contain';

/** The space of a clip that is missing or cannot load. */
export function MediaMessage({
  title,
  detail,
}: {
  title: string;
  detail: string;
}) {
  return (
    <div
      className={cn(
        frame,
        'bg-[repeating-linear-gradient(45deg,var(--color-panel-workout)_0_14px,#1A1B17_14px_28px)] px-5 text-center text-workout-muted',
      )}
    >
      <div className="grid justify-items-center gap-2">
        <ImageOff className="size-8" aria-hidden />
        <p className="text-body font-semibold">{title}</p>
        <p className="text-label">{detail}</p>
      </div>
    </div>
  );
}

function MediaLink({ media }: { media: ExerciseMedia }) {
  if (!useOnlineStatus())
    return (
      <p className="rounded-xl border border-workout-border bg-panel-workout p-4 text-workout-muted">
        Video on {media.source} · Needs a connection
      </p>
    );
  return (
    <Button
      asChild
      variant="outline"
      className="h-auto min-h-13 w-full rounded-xl border-workout-border-strong bg-panel-workout text-body font-semibold whitespace-normal text-workout-text"
    >
      <a href={media.url} target="_blank" rel="noreferrer">
        Watch on {media.source}
        <ExternalLink aria-hidden className="size-4 text-workout-accent" />
        <span className="sr-only">(opens outside the app)</span>
      </a>
    </Button>
  );
}

/** A silent loop that the user can pause. It waits for Play with reduced motion. */
function Clip({
  media,
  label,
  onError,
}: {
  media: ExerciseMedia;
  label: string;
  onError: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [autoPlay] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  function toggle() {
    if (!video.current?.paused) video.current?.pause();
    // A failed load is reported by the video's own error event.
    else video.current.play().catch(() => undefined);
  }
  return (
    <>
      <video
        ref={video}
        src={media.url}
        poster={media.posterUrl ?? undefined}
        aria-label={label}
        autoPlay={autoPlay}
        loop
        muted
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={onError}
        className={fit}
      />
      <Button
        type="button"
        size="icon"
        onClick={toggle}
        aria-label={playing ? 'Pause clip' : 'Play clip'}
        className="absolute right-2 bottom-2 size-11 rounded-full bg-panel-workout text-workout-text"
      >
        {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
      </Button>
    </>
  );
}

/** Shows a clip, video, image or link by its format, whatever its source is. */
export default function ExerciseMediaView({
  media,
  name,
}: {
  media: ExerciseMedia;
  name: string;
}) {
  const online = useOnlineStatus();
  // Losing or regaining the connection is a reason to try again.
  const [failedWhile, setFailedWhile] = useState<boolean | null>(null);
  const failed = failedWhile === online;
  const fail = () => setFailedWhile(online);
  const label =
    (media.purpose === 'MOVEMENT' ? 'Movement clip: ' : 'Video: ') + name;
  let content;
  if (media.format === 'LINK') content = <MediaLink media={media} />;
  else if (failed)
    content = (
      <MediaMessage
        title={online ? 'This clip could not load' : 'This clip is not saved'}
        detail={
          online
            ? 'The written steps are in the guide.'
            : 'It needs a connection. The written steps are in the guide.'
        }
      />
    );
  else
    content = (
      <div className={cn(frame, 'bg-media')}>
        {media.format === 'IMAGE' ? (
          <img src={media.url} alt={label} onError={fail} className={fit} />
        ) : media.purpose === 'MOVEMENT' ? (
          <Clip media={media} label={label} onError={fail} />
        ) : (
          <video
            src={media.url}
            poster={media.posterUrl ?? undefined}
            aria-label={label}
            controls
            playsInline
            preload="metadata"
            onError={fail}
            className={fit}
          />
        )}
      </div>
    );
  return (
    <div className="grid gap-2">
      {content}
      {media.note && (
        <p className="text-label text-workout-muted">{media.note}</p>
      )}
      {media.credit && (
        <p className="text-label text-workout-muted">
          {media.creditUrl ? (
            <a
              href={media.creditUrl}
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              {media.credit}
            </a>
          ) : (
            media.credit
          )}
        </p>
      )}
    </div>
  );
}

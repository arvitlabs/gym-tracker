import { useEffect, useRef, type PointerEvent } from 'react';
import { GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = {
  weekday: string;
  disabled: boolean;
  onChoose: () => void;
  onHighlight: (day: string | null) => void;
  onDropDay: (target: string) => void;
};

// Pointer capture keeps the drag on its handle even when a finger leaves the card.
export default function DayHandle({
  weekday,
  disabled,
  onChoose,
  onHighlight,
  onDropDay,
}: Props) {
  const down = useRef<number | null>(null);
  const dragging = useRef(false);
  const frame = useRef<number | undefined>(undefined);
  useEffect(() => stopScroll, []);
  function stopScroll() {
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    frame.current = undefined;
  }
  function target(e: Pick<PointerEvent, 'clientX' | 'clientY'>) {
    return document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>('[data-weekday]')?.dataset.weekday;
  }
  function cancel() {
    stopScroll();
    down.current = null;
    onHighlight(null);
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="-ml-2 -mr-2 h-12 w-11 shrink-0 touch-none select-none cursor-grab text-workout-muted hover:bg-transparent hover:text-workout-accent active:cursor-grabbing"
      aria-label={'Move ' + weekday}
      disabled={disabled}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        dragging.current = false;
        down.current = e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (down.current === null || !e.isPrimary) return;
        if (Math.abs(e.clientY - down.current) < 6 && !dragging.current) return;
        dragging.current = true;
        const { clientX, clientY } = e;
        const area = e.currentTarget.closest('main')?.parentElement;
        stopScroll();
        function highlight() {
          onHighlight(target({ clientX, clientY }) ?? null);
          if (!area) return;
          const { top, bottom } = area.getBoundingClientRect();
          const speed =
            clientY < top + 52 ? -10 : clientY > bottom - 52 ? 10 : 0;
          if (!speed) return;
          const before = area.scrollTop;
          area.scrollBy(0, speed);
          if (area.scrollTop !== before)
            frame.current = requestAnimationFrame(highlight);
        }
        highlight();
      }}
      onPointerUp={(e) => {
        if (down.current === null || !e.isPrimary) return;
        const row = target(e);
        cancel();
        if (dragging.current && row) onDropDay(row);
      }}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      onKeyDown={(e) => {
        if (e.key === 'Escape') cancel();
      }}
      onClick={(e) => {
        if (!dragging.current || e.detail === 0) onChoose();
      }}
    >
      <GripVertical aria-hidden />
    </Button>
  );
}

import { useEffect, useRef, type PointerEvent } from 'react';
import { GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = {
  weekday: string;
  disabled: boolean;
  onChoose: () => void;
  onHighlight: (day: string | null) => void;
  onDropDay: (target: string) => void;
  item?: boolean;
};

// Pointer capture keeps the drag on its handle even when a finger leaves the card.
export default function DayHandle({
  weekday,
  disabled,
  onChoose,
  onHighlight,
  onDropDay,
  item = false,
}: Props) {
  const down = useRef<number | null>(null);
  const dragging = useRef(false);
  const frame = useRef<number | undefined>(undefined);
  const preview = useRef<HTMLElement | null>(null);
  const source = useRef<HTMLElement | null>(null);
  const offset = useRef({ x: 0, y: 0 });
  useEffect(
    () => () => {
      stopScroll();
      clearPreview();
    },
    [],
  );

  function clearPreview() {
    preview.current?.remove();
    preview.current = null;
    if (source.current) source.current.style.opacity = '';
    source.current = null;
  }

  function startPreview(handle: HTMLElement, clientX: number, clientY: number) {
    const row = handle.closest<HTMLElement>(
      item ? '[data-item-id]' : '[data-weekday]',
    );
    if (!row) return;
    const rect = row.getBoundingClientRect();
    const copy = row.cloneNode(true) as HTMLElement;
    copy
      .querySelectorAll('[id]')
      .forEach((element) => element.removeAttribute('id'));
    copy.removeAttribute('id');
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    Object.assign(copy.style, {
      position: 'fixed',
      left: rect.left + 'px',
      top: rect.top + 'px',
      width: rect.width + 'px',
      height: rect.height + 'px',
      margin: '0',
      zIndex: '999',
      pointerEvents: 'none',
      opacity: '0.95',
      boxShadow: '0 12px 28px rgba(0, 0, 0, 0.4)',
    });
    offset.current = { x: clientX - rect.left, y: clientY - rect.top };
    document.body.appendChild(copy);
    row.style.opacity = '0.4';
    source.current = row;
    preview.current = copy;
  }
  function stopScroll() {
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    frame.current = undefined;
  }
  function target(e: Pick<PointerEvent, 'clientX' | 'clientY'>) {
    return document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>(item ? '[data-item-id]' : '[data-weekday]')
      ?.getAttribute(item ? 'data-item-id' : 'data-weekday');
  }
  function cancel() {
    stopScroll();
    clearPreview();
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
        const { clientX, clientY } = e;
        if (!dragging.current) startPreview(e.currentTarget, clientX, clientY);
        dragging.current = true;
        if (preview.current) {
          preview.current.style.left = clientX - offset.current.x + 'px';
          preview.current.style.top = clientY - offset.current.y + 'px';
        }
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

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { weekdays, type WorkoutDay } from '../data/week';

type Props = {
  offline: boolean;
  days: WorkoutDay[];
  source: string;
  onClose: () => void;
  onMove: (from: string, to: string) => void;
};
export default function DayPicker({
  offline,
  days,
  source,
  onClose,
  onMove,
}: Props) {
  const selected = days.find((day) => day.weekday === source);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[85dvh] overflow-auto border-workout-border bg-panel-workout font-body text-workout-text">
        <DialogHeader>
          <DialogTitle>Move {selected?.focus ?? 'rest day'}</DialogTitle>
          <DialogDescription className="text-workout-muted">
            Choose a day to swap with{' '}
            {weekdays.find((d) => d.toUpperCase() === source)}.{' '}
            {offline
              ? 'Moves sync when you reconnect.'
              : 'Changes save immediately.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          {weekdays.map((label) => {
            const target = label.toUpperCase();
            const day = days.find((d) => d.weekday === target);
            if ((offline && !day) || target === source || (!day && !selected))
              return null;
            return (
              <Button
                key={label}
                variant="outline"
                className="h-auto min-h-12 justify-between gap-2 whitespace-normal rounded-xl border-workout-border bg-workout text-body"
                onClick={() => {
                  onClose();
                  onMove(source, target);
                }}
              >
                {label}{' '}
                <span className="text-right text-week-meta text-workout-muted">
                  {day?.focus ?? 'Rest'}
                </span>
              </Button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

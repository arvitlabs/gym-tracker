import { ChoiceDialog } from '@/components/ui/choice-dialog';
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
  const choices = weekdays.flatMap((label) => {
    const value = label.toUpperCase();
    const day = days.find((entry) => entry.weekday === value);
    if ((offline && !day) || value === source || (!day && !selected)) return [];
    return [{ value, label, detail: day?.focus ?? 'Rest' }];
  });

  return (
    <ChoiceDialog
      open
      title={'Move ' + (selected?.focus ?? 'rest day')}
      description={
        <>
          Choose a day to swap with{' '}
          {weekdays.find((day) => day.toUpperCase() === source)}.{' '}
          {offline
            ? 'Moves sync when you reconnect.'
            : 'Changes save immediately.'}
        </>
      }
      choices={choices}
      onClose={onClose}
      onSelect={(target) => onMove(source, target)}
    />
  );
}

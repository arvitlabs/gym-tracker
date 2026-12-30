import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { WorkoutDay } from '../data/week';
import ExerciseRow from './ExerciseRow';
import DayHandle from './DayHandle';
import { useState } from 'react';
import { ChoiceDialog } from '@/components/ui/choice-dialog';

const sections: Record<string, { title: string; color: string }> = {
  WARMUP: { title: 'Warm-up', color: 'text-workout-warmup' },
  MAIN: { title: 'Main', color: 'text-workout-accent' },
  COOLDOWN: { title: 'Stretch', color: 'text-workout-cooldown' },
};

type Props = {
  handle: ReactNode;
  highlighted: boolean;
  weekday: string;
  day?: WorkoutDay;
  /** Position among this week's training days. */
  number: number;
  open: boolean;
  onToggle: () => void;
  canReorder: boolean;
  onReorder: (
    dayId: string,
    sectionId: string,
    sourceId: string,
    targetId: string,
  ) => void;
};
export default function DayRow({
  weekday,
  day,
  number,
  open,
  onToggle,
  handle,
  highlighted,
  canReorder,
  onReorder,
}: Props) {
  const [selected, setSelected] = useState<{
    sectionId: string;
    itemId: string;
  } | null>(null);
  const [highlightItem, setHighlightItem] = useState<string | null>(null);
  const count = day?.sections
    .flatMap((s) => s.items)
    .filter((i) => 'exercise' in i).length;
  return (
    <li
      data-weekday={weekday.toUpperCase()}
      className={
        'flex items-stretch gap-2 rounded-2xl ' +
        (highlighted
          ? 'shadow-[0_-3px_0_0_var(--color-workout-accent)] ring-2 ring-workout-accent'
          : '')
      }
    >
      <span
        className={
          'sticky top-0 flex h-16 w-[34px] self-start shrink-0 items-center font-display text-week-focus font-bold uppercase ' +
          (day ? 'text-workout-accent' : 'text-workout-muted')
        }
      >
        {weekday.slice(0, 3)}
      </span>
      <div
        className={
          'min-w-0 flex-1 rounded-2xl border-[1.5px] ' +
          (open && day ? 'border-workout-accent' : 'border-workout-border') +
          (day ? ' bg-panel-workout' : ' border-dashed')
        }
      >
        <div className="flex min-h-[60px] items-center gap-1.5 py-1 pr-1.5 pl-2">
          {handle}
          {day ? (
            <button
              aria-label={
                weekday + ' ' + day.focus + ', ' + count + ' exercises'
              }
              aria-expanded={open}
              onClick={onToggle}
              className="flex min-h-[52px] min-w-0 flex-1 items-center justify-between gap-2 rounded-lg px-1 text-left focus-visible:outline-2 focus-visible:outline-workout-accent"
            >
              <span className="flex min-w-0 flex-col gap-[3px]">
                <span className="text-week-focus font-semibold">
                  {day.focus}
                </span>
                <span className="text-week-meta text-workout-muted">
                  Day {number} · {count} exercises
                </span>
              </span>
              <ChevronDown
                aria-hidden
                className={
                  'size-[18px] shrink-0 text-workout-muted ' +
                  (open ? 'rotate-180' : '')
                }
              />
            </button>
          ) : (
            <span className="px-1 text-body text-workout-muted">Rest</span>
          )}
        </div>
        {open && day && (
          <div className="flex flex-col gap-3 px-2 pb-2.5">
            <Button
              disabled
              variant="outline"
              className="my-2 h-auto min-h-11 w-full whitespace-normal rounded-xl border-workout-accent bg-transparent text-workout-accent disabled:opacity-75"
            >
              Use this workout today
            </Button>
            {day.sections.map((section) => {
              const style = sections[section.name];
              return (
                <section key={section.name}>
                  <h2
                    className={
                      'mb-1.5 flex items-center gap-2 px-1 text-caption font-bold uppercase tracking-wider ' +
                      style.color
                    }
                  >
                    <span className="h-3.5 w-1 rounded-sm bg-current" />
                    {style.title}
                  </h2>
                  <ul className="grid gap-1">
                    {section.items.map((item) =>
                      'cue' in item ? (
                        <li
                          className="px-2 py-1 text-label text-workout-muted"
                          key={item.id}
                        >
                          {item.cue}
                        </li>
                      ) : (
                        <ExerciseRow
                          key={item.id}
                          item={item}
                          section={section.name}
                          highlighted={highlightItem === item.id}
                          handle={
                            <DayHandle
                              item
                              weekday={item.exercise.name}
                              disabled={
                                !canReorder ||
                                section.items.filter(
                                  (entry) => 'exercise' in entry,
                                ).length < 2
                              }
                              onChoose={() =>
                                setSelected({
                                  sectionId: section.id,
                                  itemId: item.id,
                                })
                              }
                              onHighlight={setHighlightItem}
                              onDropDay={(target) => {
                                if (
                                  section.items.some(
                                    (entry) =>
                                      entry.id === target &&
                                      'exercise' in entry,
                                  )
                                )
                                  onReorder(
                                    day.id,
                                    section.id,
                                    item.id,
                                    target,
                                  );
                              }}
                            />
                          }
                        />
                      ),
                    )}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </div>
      <ChoiceDialog
        open={!!selected}
        title="Move exercise"
        description="Choose the exercise position within this section."
        choices={
          day?.sections
            .find((section) => section.id === selected?.sectionId)
            ?.items.flatMap((item) =>
              'exercise' in item && item.id !== selected?.itemId
                ? [{ value: item.id, label: item.exercise.name }]
                : [],
            ) ?? []
        }
        onClose={() => setSelected(null)}
        onSelect={(target) => {
          if (day && selected)
            onReorder(day.id, selected.sectionId, selected.itemId, target);
        }}
      />
    </li>
  );
}

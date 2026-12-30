import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { sectionInfo, target } from '../../plan/data/week';
import {
  workoutExerciseDone,
  workoutMovements,
  type WorkoutDraft,
} from '../data/workoutDraft';
import WorkoutProgress from './WorkoutProgress';

export default function WorkoutList({
  draft,
  time,
  selectedIndex,
  open,
  onOpenChange,
  onChoose,
}: {
  draft: WorkoutDraft;
  time: string;
  selectedIndex: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChoose: (index: number) => void;
}) {
  const movements = workoutMovements(draft);
  const current = movements[selectedIndex]?.item;
  const completed = movements.filter(({ item }) =>
    workoutExerciseDone(item),
  ).length;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-black/65 backdrop-blur-none"
        className="top-auto bottom-0 flex max-h-[92dvh] w-full max-w-lg -translate-y-0 flex-col gap-0 overflow-hidden rounded-t-3xl rounded-b-none border border-workout-border-strong bg-panel-workout p-0 font-body text-workout-text ring-0 sm:max-w-lg"
      >
        <div className="grid gap-3 border-b border-workout-border px-5 pt-3 pb-4">
          <span
            aria-hidden
            className="mx-auto h-1 w-10 rounded-full bg-workout-border-strong"
          />
          <DialogHeader className="flex-row items-end justify-between">
            <div className="min-w-0">
              <p className="text-label font-semibold tracking-wider text-workout-muted uppercase">
                {draft.focus} · {time}
              </p>
              <DialogTitle className="font-display text-title font-bold uppercase">
                Today’s workout
              </DialogTitle>
            </div>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Close"
              onClick={() => onOpenChange(false)}
              className="size-11 rounded-xl bg-workout text-workout-text hover:bg-workout-border hover:text-workout-text"
            >
              <X aria-hidden />
            </Button>
          </DialogHeader>
          <WorkoutProgress draft={draft} currentId={current?.id} />
          <DialogDescription className="text-label font-normal text-workout-soft">
            {completed} of {movements.length} done
          </DialogDescription>
        </div>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {draft.sections.map((section) => {
            const group = movements.filter(
              (entry) => entry.section.id === section.id,
            );
            if (!group.length) return null;
            const { title, color } = sectionInfo(section.name);
            return (
              <section key={section.id}>
                <div className="mb-1.5 flex justify-between gap-3 text-label font-bold tracking-wider uppercase">
                  <h2 className="flex items-center gap-2" style={{ color }}>
                    <span
                      aria-hidden
                      className="h-4 w-1 rounded-sm bg-current"
                    />
                    {title}
                  </h2>
                  <span className="text-workout-muted">
                    {
                      group.filter(({ item }) => workoutExerciseDone(item))
                        .length
                    }
                    /{group.length}
                  </span>
                </div>
                <div className="space-y-1">
                  {group.map(({ item }) => {
                    const done = workoutExerciseDone(item);
                    const here = item.id === current?.id;
                    const meta =
                      item.loggingMethod === 'DONE_ONLY'
                        ? target(item.targetSnapshot)
                        : `${item.sets.filter((set) => set.doneAt).length}/${item.sets.length} sets`;
                    return (
                      <Button
                        key={item.id}
                        variant="ghost"
                        aria-label={`${item.nameSnapshot}, ${done ? 'done' : 'not done'}, ${meta}`}
                        aria-current={here ? 'true' : undefined}
                        onClick={() => {
                          onChoose(
                            movements.findIndex(
                              (entry) => entry.item.id === item.id,
                            ),
                          );
                          onOpenChange(false);
                        }}
                        className={
                          'h-auto min-h-14 w-full justify-start gap-3 rounded-xl px-2.5 py-2 text-left text-body whitespace-normal hover:bg-workout-border hover:text-workout-text ' +
                          (here
                            ? 'border-workout-accent bg-workout-border/50 text-workout-text'
                            : done
                              ? 'text-workout-muted'
                              : 'text-workout-text')
                        }
                      >
                        <span
                          className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-workout-border-strong"
                          style={{
                            borderColor: done || here ? color : undefined,
                            backgroundColor: done ? color : undefined,
                          }}
                        >
                          {done && (
                            <Check
                              className="size-3.5 text-workout"
                              strokeWidth={3}
                              aria-hidden
                            />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block leading-tight font-semibold">
                            {item.nameSnapshot}
                          </span>
                          <span className="block text-label font-normal text-workout-muted">
                            {meta}
                          </span>
                        </span>
                        {here && (
                          <span className="shrink-0 rounded-full bg-workout-accent px-2 py-0.5 text-caption font-bold uppercase text-workout-on-accent">
                            Now
                          </span>
                        )}
                      </Button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
        {current && (
          <div className="border-t border-workout-border px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <Button
              className="h-auto min-h-14 w-full rounded-2xl bg-workout-accent py-2 font-display text-title leading-tight font-bold whitespace-normal uppercase text-workout-on-accent hover:bg-workout-accent/90"
              onClick={() => onOpenChange(false)}
            >
              Back to {current.nameSnapshot}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

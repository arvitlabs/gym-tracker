import { sectionInfo } from '../../plan/data/week';
import {
  workoutExerciseDone,
  workoutMovements,
  type WorkoutDraft,
} from '../data/workoutDraft';

export default function WorkoutProgress({
  draft,
  currentId,
}: {
  draft: WorkoutDraft;
  currentId?: string;
}) {
  const movements = workoutMovements(draft);
  return (
    <div
      className="flex gap-1.5"
      role="progressbar"
      aria-label="Workout progress"
      aria-valuemin={0}
      aria-valuemax={movements.length}
      aria-valuenow={
        movements.filter(({ item }) => workoutExerciseDone(item)).length
      }
    >
      {draft.sections.map((section) => {
        const group = movements.filter(
          (entry) => entry.section.id === section.id,
        );
        if (!group.length) return null;
        return (
          <div
            key={section.id}
            className="flex min-w-0 gap-0.5"
            style={{ flex: group.length }}
          >
            {group.map(({ item }) => {
              const done = workoutExerciseDone(item);
              return (
                <span
                  key={item.id}
                  className={
                    'h-1.5 min-w-0 flex-1 rounded-full ' +
                    (done || item.id === currentId ? '' : 'bg-workout-border')
                  }
                  style={
                    done || item.id === currentId
                      ? {
                          backgroundColor: sectionInfo(section.name).color,
                          opacity: done ? 1 : 0.5,
                        }
                      : undefined
                  }
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

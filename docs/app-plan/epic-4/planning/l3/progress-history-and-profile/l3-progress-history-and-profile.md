# L3 — Progress, history and profile

**ID** GT-08

**Parent** [L2 — Phase 1 MVP](../../l2/phase-1-mvp.md)

**Board issue type** Epic

**Status** In progress

**Iteration** Unset until sprint selection. Proposed for Sprint 4 (December 31, 2026–January 13, 2027).

**Outcome** A user can look back at their workouts, see how their training week and month are going, and keep their profile up to date.

**Done when** Progress shows saved history and the accepted progress measure, a past workout shows its recorded targets and actual sets, Today reflects a finished workout, and profile changes persist without altering the plan or history.

**Scope** Prototype screens 16 Progress, 17 Past workout and 18 Profile, plus the progress parts of 11 Today and 14 Workout Complete, including its body map. Includes the account-scoped reads and the profile update they need.

**Draft task estimate** 31 focused hours: the 28-hour release baseline plus 3 for the body map. Refine during sprint selection.

**First end-to-end slice** Finish a workout → open Progress → see it at the top of history → open it → see each target beside the recorded sets.

## L4 tasks in dependency order

1. [GT-08.01 — Confirm the progress, history and profile rules](l4-confirm-progress-rules.md)
2. [GT-08.02 — Show the workout history](l4-show-workout-history.md)
3. [GT-08.03 — Show a past workout with target and actual sets](l4-show-past-workout.md)
4. [GT-08.04 — Show weekly and monthly workout progress](l4-show-workout-day-progress.md)
5. [GT-08.05 — Show progress on Today and after a finished workout](l4-show-progress-on-today.md)
6. [GT-08.06 — View and edit the profile](l4-edit-profile.md)
7. [GT-08.08 — Show trained muscles on a body map](l4-show-body-map.md)
8. [GT-08.07 — Verify history, progress and profile on phones](l4-verify-progress-flow.md)

## Accepted rules

Settled on December 30, 2026 in GT-08.01 and recorded in the decision log.

1. **Progress.** Workout-day goals: 5 days a week and 20 a month on the five-day plan. No streaks or freezes.
2. **Workout day.** At least half of the main exercises have activity on that date. Warm-ups and stretches do not matter.
3. **Target hit.** Every target set is logged with at least the target reps and weight.
4. **Today.** A finished workout shows as done with a link to its summary and no second Start.
5. **Profile.** Height, weight, age, goal and experience are editable. The current plan stays the same.
6. **Included.** The body map on Workout Complete.
7. **Later.** Personal bests, body-weight logging and workout reminders.

## AI rules to apply

NestJS architecture, controller, query and read model, authorization, validation, and query performance and pagination rules. React feature boundary, server data and cache, loading and error recovery, forms, accessibility and shared UI rules. Read only the ones each task needs, starting from the shared `RULES-INDEX.md`.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Earlier goal rules](../../../../epic-3/archive/pre-2026-12-07/epic-3-decisions.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/65

# L3 — Progress, history and profile

**ID** GT-08

**Parent** [L2 — Phase 1 MVP](../../l2/phase-1-mvp.md)

**Board issue type** Epic

**Status** Proposed

**Iteration** Unset until sprint selection. Proposed for Sprint 4 (December 31, 2026–January 13, 2027).

**Outcome** A user can look back at their workouts, see how their training week and month are going, and keep their profile up to date.

**Done when** Progress shows saved history and the accepted progress measure, a past workout shows its recorded targets and actual sets, Today reflects a finished workout, and profile changes persist without altering the plan or history.

**Scope** Prototype screens 16 Progress, 17 Past workout and 18 Profile, plus the progress parts of 11 Today and 14 Workout Complete. Includes the account-scoped reads and the profile update they need.

**Draft task estimate** 28 focused hours, matching the release baseline for this area. Refine during sprint selection.

**First end-to-end slice** Finish a workout → open Progress → see it at the top of history → open it → see each target beside the recorded sets.

## L4 tasks in dependency order

1. [GT-08.01 — Confirm the progress, history and profile rules](l4-confirm-progress-rules.md)
2. [GT-08.02 — Show the workout history](l4-show-workout-history.md)
3. [GT-08.03 — Show a past workout with target and actual sets](l4-show-past-workout.md)
4. [GT-08.04 — Show weekly and monthly workout progress](l4-show-workout-day-progress.md)
5. [GT-08.05 — Show progress on Today and after a finished workout](l4-show-progress-on-today.md)
6. [GT-08.06 — View and edit the profile](l4-edit-profile.md)
7. [GT-08.07 — Verify history, progress and profile on phones](l4-verify-progress-flow.md)

## Open questions for GT-08.01

1. **Streak or workout-day goals.** The December spec has streaks with freezes. The earlier decisions replaced them with workout days per week and month. Suggested: workout-day goals.
2. **Which workouts count.** The earlier rule needs activity in half of all exercises, including warm-ups and stretches. Finishing all 5 main exercises of a 16-exercise day would not count. Suggested: half of the main exercises.
3. **When a target is hit.** Suggested: every target set is logged with at least the target reps and weight. Session credit keeps its own rule and ignores reps and weight.
4. **Today after a finished workout.** Suggested: show it as done with a link to the summary, and do not offer Start again.
5. **Editable profile fields.** Suggested: body stats, goal and experience, with the current plan kept. Location and training days stay read-only while only the five-day gym plan exists.
6. **Left for later.** Suggested: personal bests, the body map, body-weight logging and workout reminders.

## AI rules to apply

NestJS architecture, controller, query and read model, authorization, validation, and query performance and pagination rules. React feature boundary, server data and cache, loading and error recovery, forms, accessibility and shared UI rules. Read only the ones each task needs, starting from the shared `RULES-INDEX.md`.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Earlier goal rules](../../../../epic-3/archive/pre-2026-12-07/epic-3-decisions.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/65

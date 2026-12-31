# L4 — Show which workouts are done this week

**ID** GT-10.02

**Parent** [L3 — Start and change workout](l3-start-and-change-workout.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 3 focused hours, draft for sprint sizing.

**Area** Backend, frontend

**Scope** Return the plan days whose workouts counted this week with the progress result, and keep them on the phone for offline mode together with workouts that have not uploaded.

**Depends on** GT-10.01.

## Acceptance criteria

- Given a workout counted as a workout day this week, when progress is read, then its plan day is listed once.
- Given a workout with too little activity, one from last week or one from another account, when progress is read, then its plan day is not listed.
- Given a workout finished offline, when the week’s workouts are shown before and after it uploads, then it is done both times.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the prototype, reuse theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

A PostgreSQL test covers a counted workout, one with too little activity, last week, a workout across Monday midnight and another account. The phone adds waiting workouts by the same rule and keeps the list after they upload.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/86

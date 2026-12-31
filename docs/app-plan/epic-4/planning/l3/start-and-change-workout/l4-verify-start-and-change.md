# L4 — Verify starting and changing workouts

**ID** GT-10.06

**Parent** [L3 — Start and change workout](l3-start-and-change-workout.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 4 focused hours, draft for sprint sizing.

**Area** Quality

**Scope** Check the complete flow on the production build with the real API and database, online and offline, and compare the sheet with the prototype.

**Depends on** GT-10.02 to GT-10.05.

## Acceptance criteria

- Given the prototype’s sheet, when it is compared at 320px, 390px and desktop widths, then differences are intended and recorded.
- Given a workout is saved and changed offline, when the signal returns, then each workout exists once and the swap is applied once.
- Given the full checks run, when the epic is raised for review, then format, lint, builds and all tests pass.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the prototype, reuse theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

The sheet was compared with the prototype at 320px, 390px and desktop widths. It lists workouts inside the sheet, adds saving, and leaves out estimated minutes. Format, lint, builds, 10 backend tests and 63 browser tests pass. No physical phone was tested.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/90

# L4 — Confirm the start and change rules

**ID** GT-10.01

**Parent** [L3 — Start and change workout](l3-start-and-change-workout.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 1 focused hours, draft for sprint sizing.

**Area** Product, frontend, backend

**Scope** Record how the Start sheet works, when a different workout swaps days or is an extra session, and what happens to a running workout.

**Depends on** GT-09.

## Acceptance criteria

- Given the prototype’s Start sheet, when the rules are recorded, then each choice says whether the week changes.
- Given a running workout with logged activity, when the user changes workout, then the rules offer to keep going, save it or discard it.
- Given older rules say a change always discards, when the decision log is read, then it says what replaced them.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the prototype, reuse theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

Agreed with the user on December 31, 2026 and recorded in the decision log. The rules for earlier workouts, an already finished day and offline rest days were added while building, because the prototype does not cover them.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/85

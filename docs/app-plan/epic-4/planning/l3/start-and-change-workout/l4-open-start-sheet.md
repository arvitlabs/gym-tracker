# L4 — Open the Start sheet from the round button

**ID** GT-10.03

**Parent** [L3 — Start and change workout](l3-start-and-change-workout.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend

**Scope** Make the round Start button open the prototype’s sheet with today’s workout, its exercises and targets, and Start or Resume. Cover rest days, a missing plan, loading and failed reads.

**Depends on** GT-10.01.

## Acceptance criteria

- Given a training day, when the user taps the round Start button on any main screen, then the sheet shows today’s workout and Start opens it.
- Given an unfinished workout, when the sheet opens, then it offers Resume and creates no second workout.
- Given a rest day, when the sheet opens, then it says so and lists the week’s workouts.
- Given no plan or a failed read, when the sheet opens, then it explains what to do next.
- Given a keyboard or screen reader, when the sheet opens and closes, then focus moves into it and returns.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the prototype, reuse theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

Browser tests open the sheet from all four tabs, start and resume one workout, and cover a rest day, a missing plan and focus returning to the button. The failed-read message has no test of its own.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/87

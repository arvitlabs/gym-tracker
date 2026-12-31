# L4 — Change a running workout

**ID** GT-10.05

**Parent** [L3 — Start and change workout](l3-start-and-change-workout.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend

**Scope** Let the user change workout from the workout screen and everywhere else the sheet opens. Ask first when sets are logged, with Keep going, Save it and change, and Discard and change.

**Depends on** GT-10.04.

## Acceptance criteria

- Given nothing is logged, when the user changes workout, then the new one replaces it without a question.
- Given logged activity, when the user chooses Save it and change, then the old workout is in history with only what was logged, and the new one starts at zero.
- Given logged activity, when the user chooses Discard and change, then only the new workout remains.
- Given the user chooses Keep going or closes the sheet, when they return to the workout, then its sets, values and time are unchanged.
- Given the new workout cannot start, when the change fails, then the running workout is still there.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the prototype, reuse theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

Browser tests cover all three answers, no question when nothing is logged, and a failed change that leaves the running workout as it was. A saved workout uploads with only its logged set. A running workout that already counts as a workout day keeps its day when it is saved.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/89

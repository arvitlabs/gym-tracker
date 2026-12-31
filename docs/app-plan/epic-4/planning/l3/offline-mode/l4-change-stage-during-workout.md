# L4 — Change exercise stage during a workout

**ID** GT-09.06

**Parent** [L3 — Offline mode and staying signed in](l3-offline-mode.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** Medium

**Estimate** 4 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed

**Scope** Allow a confirmed exercise-stage change from a running workout. With no sets logged for that exercise, replace it in the workout. With sets logged, keep today's exercise and use the new stage from the next workout. A stage change needs a connection. Editing targets never changes the running workout.

**Depends on** GT-09.02 and GT-06.03.

## Acceptance criteria

- Given no sets are logged for an exercise, when the user confirms the next stage, then the running workout shows the new exercise with its targets and the other exercises stay as they were.
- Given sets are logged for that exercise, when the user confirms the next stage, then those sets and the exercise stay and the next workout uses the new stage.
- Given the changed workout is finished, when it uploads, then the server accepts it and history shows the exercise that was done.
- Given targets are edited during a workout, when the user returns to it, then its targets are unchanged.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the existing screens, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

A browser test with the real API changes one exercise before and one after a set is logged, checks that the other exercises stay unchanged, and confirms the stored stages and session credit. The confirmation says what will happen to the running workout.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/81

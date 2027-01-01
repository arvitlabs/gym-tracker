# L4 — Verify exercise media

**ID** GT-11.06

**Parent** [L3 — Exercise clips and videos](l3-exercise-media.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 3 focused hours, draft for sprint sizing.

**Area** Testing

**Scope** Check the complete flow with the real API, the production build and phone widths.

**Depends on** GT-11.02 to GT-11.05.

## Acceptance criteria

- Given the production build, when the phone goes offline during a workout, then the current and next clips play.
- Given 320px, 390px and desktop widths, when clips, links and empty states show, then nothing is clipped or scrolls sideways.
- Given the format, lint, build, backend and browser checks, when they run, then they pass.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules.

Format, lint, both builds, the backend tests and the browser tests pass locally. Not tested on a physical phone, so iPhone Safari is still to be checked.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/98

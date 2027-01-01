# L4 — Add the first movement clips

**ID** GT-11.03

**Parent** [L3 — Exercise clips and videos](l3-exercise-media.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 3 focused hours, draft for sprint sizing.

**Area** Content

**Scope** Compare the free public-domain clips with our written steps. Add the ones that match and leave out the others.

**Depends on** GT-11.02.

## Acceptance criteria

- Given a clip, when it is added, then its movement was compared with the written steps.
- Given a clip that differs in equipment or setup, when it is shown, then a short note says so.
- Given no matching clip, when the media file is read, then the exercise has none.
- Given the clip files, when someone checks their origin, then the source and license are recorded beside them.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules.

Four frames of each clip were compared with the written steps on January 1, 2027. 40 of 88 exercises have a clip: 39 of 44 strength exercises and band pull-aparts. Seven have a note about a difference. No trainer has reviewed the clips.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/95

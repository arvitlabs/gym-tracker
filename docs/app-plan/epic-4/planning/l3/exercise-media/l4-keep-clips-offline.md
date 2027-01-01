# L4 — Keep clips available offline

**ID** GT-11.05

**Parent** [L3 — Exercise clips and videos](l3-exercise-media.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 3 focused hours, draft for sprint sizing.

**Area** Frontend

**Scope** Save the clips of the downloaded plan on the phone. Video links need a connection.

**Depends on** GT-11.04.

## Acceptance criteria

- Given the plan was opened online, when the phone goes offline, then its clips play without having been watched before.
- Given a clip cannot be saved, when the plan opens, then the plan and workout still work.
- Given the app is offline, when the guide shows a video link, then it says the link needs a connection.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules.

A browser test with the production build and real API confirms every clip of the plan is saved, then loads one offline through the service worker. In Chrome a clip that was never watched played offline.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/97

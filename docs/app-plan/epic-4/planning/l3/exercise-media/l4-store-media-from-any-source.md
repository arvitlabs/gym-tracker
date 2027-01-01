# L4 — Store exercise media from any source

**ID** GT-11.02

**Parent** [L3 — Exercise clips and videos](l3-exercise-media.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 4 focused hours, draft for sprint sizing.

**Area** Backend

**Scope** Add one media list per exercise with its purpose, format, address, source name, credit and note. Move the saved MuscleWiki links into it and return it with the plan.

**Depends on** GT-11.01.

## Acceptance criteria

- Given an exercise with a clip and a video link, when the plan or exercise is read, then both are returned in order with their source.
- Given the saved MuscleWiki links, when the migration runs on existing data, then every link is kept.
- Given a changed address in the media file, when the seed runs again, then the exercise uses the new one, also after the plan is published.
- Given an address that is not https or a file of the app, when it is saved, then the database refuses it.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules.

A backend test reads both entries through the API, switches one to another source, restores the file with the seed after publishing, and confirms unsafe addresses are refused. The migration ran on a database with a saved link, which was kept, and the schema showed no drift.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/94

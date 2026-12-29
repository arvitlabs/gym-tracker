# L4 — Start a workout with saved targets

**ID** GT-06.03

**Parent** [L3 — Today and workout logging](l3-today-and-workout-logging.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** High

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Create one active session from the resolved day, capturing the accepted exercise/track/stage/target snapshot and chosen location. Use shared warm-up and cool-down items and exclude flagged items for Release 1. Add schema changes through migrations if the agreed contract requires them.

**Depends on** GT-06.01 and GT-06.02. GT-03 plan and stage reads must be available.

## Acceptance criteria

- Given a user starts the scheduled gym day, when the session opens, then sections and targets match the accepted day resolution and the location is locked.
- Given Start is tapped twice or another session is already active, when the app handles Start, then it opens the single active session.
- Given progression or a plan changes later, when completed activity is read, then its accepted historical snapshot is preserved.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

The account's resolved scheduled day now starts a single phone-local draft with location, time zone, stage and progression IDs, source item IDs, full prescriptions, and separate target/actual sets. Start resumes an existing draft and requires explicit confirmation to discard it. The currently selected exercise is saved in the draft so Today and Resume return to that exercise. Online starts persist missing default targets before snapshotting; offline starts keep the prescription without a target ID. The workout screen shows the frozen sections and targets; set logging and final upload follow later tasks.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/47

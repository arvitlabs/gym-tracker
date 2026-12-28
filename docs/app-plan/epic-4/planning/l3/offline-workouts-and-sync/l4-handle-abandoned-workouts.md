# L4 — Handle abandoned workouts using the agreed lifecycle

**ID** GT-07.07

**Parent** [L3 — Offline workouts and sync](l3-offline-workouts-and-sync.md)

**Board issue type** Task

**Status** Todo

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** Medium

**Estimate** 2 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Implement the abandonment/auto-close behavior chosen in GT-07.01, including activity time, local date, resume/start behavior, and safe interaction with plan/day replacement. Preserve separately completed history.

**Depends on** GT-07.01, GT-07.03, GT-06.06, and existing GT-03 swap/reset integration.

## Acceptance criteria

- Given a session remains active across a local date boundary, when the app resumes, then the approved lifecycle is applied using the recorded activity and time zone.
- Given the lifecycle finalizes a draft, when the app resumes again, then it produces no second completion or duplicate queue entry.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/60

# L4 — Verify offline recovery and duplicate-safe sync

**ID** GT-07.08

**Parent** [L3 — Offline workouts and sync](l3-offline-workouts-and-sync.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** Medium

**Estimate** 3 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Exercise the full downloaded-workout flow through offline reload, completion, reconnect, lost acknowledgment, expired login, and account switching. Cover the accepted history/snapshot and lifecycle risk cases using the feature's normal entry points.

**Depends on** GT-07.02–GT-07.07 and the GT-06 complete workout flow.

## Acceptance criteria

- Given a downloaded workout, when activity is logged offline, the app is reopened, and the session syncs after reconnect, then local and server activity agree and there is one server record.
- Given acknowledgment loss or overlapping retries, when recovery completes, then history and any approved progression effects are applied once.
- Given account switching and expired authentication occur during recovery, when ownership is checked, then each session stays attached to its original account.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

`frontend/tests/offline-workout.spec.cjs` runs the full flow on the production build with the real API and database. Phone and server activity match, a lost reply leaves one workout and one credit, and account switching keeps ownership. Both screens fit 320px, 390px and desktop widths in Chromium. No physical phone was tested.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/61

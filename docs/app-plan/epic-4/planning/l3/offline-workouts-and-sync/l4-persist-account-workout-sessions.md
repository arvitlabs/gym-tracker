# L4 — Persist active and completed sessions by account

**ID** GT-07.03

**Parent** [L3 — Offline workouts and sync](l3-offline-workouts-and-sync.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** High

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Save recorded session changes durably in account-scoped IndexedDB and store finalized sessions with pending-sync state. Integrate the agreed draft contract with existing local account and plan storage. A completed screen follows a successful local save.

**Depends on** GT-07.01, GT-06.03, and GT-06.04.

## Acceptance criteria

- Given the user logs activity and reloads offline, when the same account resumes, then the accepted session, targets, and actual values are restored.
- Given local persistence fails, when a save or completion is attempted, then the app reports failure and preserves recoverable activity instead of claiming it was durably saved.
- Given the user switches accounts, when the second account opens the app, then it cannot read or upload the first account's sessions.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

Browser checks cover offline reload with targets and actual values, a full-storage failure at Finish that keeps the workout open and recoverable, and a second account that can neither see nor upload the first account's workout. Clearing a logged set now removes its completion, and a corrected phone clock cannot place activity before Start. Confirmed workouts leave the phone after 30 days.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/56

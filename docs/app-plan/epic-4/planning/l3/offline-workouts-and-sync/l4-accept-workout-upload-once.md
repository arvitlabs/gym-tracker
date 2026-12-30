# L4 — Accept a workout upload once

**ID** GT-07.04

**Parent** [L3 — Offline workouts and sync](l3-offline-workouts-and-sync.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** High

**Estimate** 6 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Implement authenticated session ingestion using the accepted payload and snapshot contract. Validate ownership, references, request limits, and target-specific activity. Commit session history and any approved progression effects together. Use migrations for required schema changes.

**Depends on** GT-07.01, GT-06.01, GT-06.07 payload, and verified account identity from GT-01.

## Acceptance criteria

- Given identical uploads for one session arrive concurrently or are retried, when ingestion completes, then the server stores one workout and applies each approved effect once.
- Given that session ID is reused with a changed payload, when it is uploaded, then the server returns the agreed conflict result and preserves the original.
- Given foreign account or mismatched track/stage references, invalid activity, or an interrupted transaction, when ingestion fails, then it leaves no partial workout or progression effects.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

`POST /api/workouts` was checked over HTTP against a temporary PostgreSQL database: three concurrent identical uploads, a changed payload, foreign accounts and references, invalid activity, a failed final write, activity on both sides of midnight, offline-created targets, and a late upload after a plan reset. This work also set database sessions to UTC. Timestamps had been stored with the server's local offset.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/57

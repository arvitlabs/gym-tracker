# L4 — Confirm the offline session and sync lifecycle

**ID** GT-07.01

**Parent** [L3 — Offline workouts and sync](l3-offline-workouts-and-sync.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** High

**Estimate** 2 focused hours, draft for sprint sizing.

**Area** Planning with frontend and backend impact

**Scope** Ask the user to resolve the December model's open questions about uploading active sessions, abandonment/auto-close, historical snapshot references, and activity-date ownership. Review how offline swaps and active-session replacement interact. Document the accepted upload payload, IDs, acknowledgment, changed-payload conflicts, retention, and retry behavior.

**Depends on** GT-06.01 and existing GT-03 offline schedule behavior. Earlier finalized-only upload rules remain historical input until reconciled.

**Decided during GT-06.03:** Unfinished drafts stay on the phone until Finish or explicit discard; only finished workouts upload. Online first Start saves a missing default progression target. Offline first Start keeps an ID-free target snapshot for later credit resolution. Complete the payload acknowledgment, changed-payload, retry, retention and reauthentication choices before ingestion.

## Acceptance criteria

- Given the current decision log lists unresolved lifecycle rules, when planning is completed, then the user's choices are recorded with acceptance examples for reload, midnight crossing, abandonment, reconnect, and plan replacement.
- Given another upload arrives for the same session ID, when its payload matches or differs, then the accepted contract defines the result and atomicity before ingestion is implemented.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

The user settled credit, phone retention and sign-out on December 30. The decision log and the upload section of the workout session contract record them with acceptance examples.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/54

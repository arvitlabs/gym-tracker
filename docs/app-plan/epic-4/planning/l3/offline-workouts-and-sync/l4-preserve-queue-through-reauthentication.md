# L4 — Preserve pending workouts through sign-out and reauthentication

**ID** GT-07.06

**Parent** [L3 — Offline workouts and sync](l3-offline-workouts-and-sync.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** High

**Estimate** 3 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Integrate pending sessions with the existing session-refresh and sign-out flows. Keep an expired login distinct from a temporary network failure, warn about unsynced work, and restore access only to the original account.

**Depends on** GT-07.03, GT-07.05, GT-01.05 refresh, and GT-01.07 sign-out.

## Acceptance criteria

- Given authentication expires while work is queued, when upload cannot continue, then local work is preserved and syncing can resume after the same account signs in.
- Given a different user signs in, when its queue is processed, then it never uploads the prior account's sessions.
- Given pending workouts exist, when the user signs out, then the agreed warning appears and the account's retained queue is hidden until that account returns.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

Browser checks with two real accounts cover an expired login with a queued workout, a second account that uploads nothing, and one upload after the original account returns. Signing out with an unfinished or unsynced workout asks first.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/59

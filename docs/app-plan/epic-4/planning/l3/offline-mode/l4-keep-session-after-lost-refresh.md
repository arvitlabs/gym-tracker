# L4 — Stay signed in after a lost session refresh

**ID** GT-09.05

**Parent** [L3 — Offline mode and staying signed in](l3-offline-mode.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 4 focused hours, draft for sprint sizing.

**Area** Backend, with a database migration

**Scope** Accept the previous refresh token until the phone uses its replacement, so a lost reply does not sign the user out. Keep expiry, sign-out, password reset and security-stamp checks as they are.

**Depends on** GT-09.01 and GT-01.05.

## Acceptance criteria

- Given the server replaced a refresh token and the reply was lost, when the phone sends the previous token later, then the session continues.
- Given the replacement token was used, when the previous token is sent, then it is refused.
- Given two refreshes arrive together, when they finish, then the phone holds one working session.
- Given the user signed out, reset the password or the session expired, when either token is sent, then it is refused.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the existing screens, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

A PostgreSQL test covers three lost replies in a row, both ways a replacement retires the older token, two refreshes at once, sign-out, expiry and password reset. A browser test restores the old cookie and stays signed in. The migration adds pending token hashes. Phones signed in before the update refresh once and continue.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/80

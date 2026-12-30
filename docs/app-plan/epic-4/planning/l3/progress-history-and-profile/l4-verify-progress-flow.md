# L4 — Verify history, progress and profile on phones

**ID** GT-08.07

**Parent** [L3 — Progress, history and profile](l3-progress-history-and-profile.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection. Proposed for Sprint 4 (December 31, 2026–January 13, 2027).

**Priority** Medium

**Estimate** 3 focused hours, draft for sprint sizing.

**Area** Frontend and backend

**Scope** Exercise the full path from finishing a workout to seeing it in history and progress, using the real API and a temporary database. Cover offline completion, late upload, account switching, month and week boundaries, and time zones. Compare every new screen with the prototype.

**Depends on** GT-08.02 to GT-08.06, and GT-08.08.

## Acceptance criteria

- Given a workout is finished offline and uploads later, when Progress and history open, then both show it once on the correct date.
- Given the user switches accounts, when Today, Progress and Profile open, then nothing from the earlier account is shown.
- Given each supported width, when the new screens are inspected, then text wraps, controls are reachable and keyboard focus is visible.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. For screens, match the named prototype screen and accepted updates, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

Browser tests on the production build with the real API finish a workout offline, upload it later, and show it once in progress, the calendar and history on the correct date. After an account switch, Today, Progress and Profile show only the new account. PostgreSQL tests cover week and month boundaries and time zones. All new screens were compared with the prototype at 320px, 390px and desktop width in Chromium, and an automated check covers keyboard focus and control height. No physical phone was tested.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Earlier goal rules](../../../../epic-3/archive/pre-2026-12-07/epic-3-decisions.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/72

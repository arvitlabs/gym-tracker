# L4 — View and edit the profile

**ID** GT-08.06

**Parent** [L3 — Progress, history and profile](l3-progress-history-and-profile.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection. Proposed for Sprint 4 (December 31, 2026–January 13, 2027).

**Priority** Medium

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend and backend

**Scope** Replace the placeholder Profile with prototype screen 18. Show the current plan, body stats, goal, experience, default location and units. Save the fields accepted in GT-08.01 and keep Sign out. Reuse the onboarding validation and choices.

**Depends on** GT-08.01, GT-02.02 and GT-01.

## Acceptance criteria

- Given saved onboarding answers, when Profile opens, then it shows the current values and the active plan with a link to Plan.
- Given valid changes, when the user saves online, then they persist without changing the active plan, exercise stages, targets or history.
- Given invalid values or a failed save, when the user saves, then the fields explain the problem and keep what was entered.
- Given the phone is offline, when Profile opens, then it says a connection is needed to edit, and Sign out still works.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. For screens, match the named prototype screen and accepted updates, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

`GET` and `POST /api/profile` read and save height, weight, age, goal and experience with the onboarding limits. A PostgreSQL test confirms that the plan, stages and other accounts stay unchanged and that other fields are ignored. Browser checks cover invalid values, a failed save that keeps the entries, and losing the connection. Location and units are read-only. Reminders are left out.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Earlier goal rules](../../../../epic-3/archive/pre-2026-12-07/epic-3-decisions.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/71

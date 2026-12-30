# L4 — Show weekly and monthly workout progress

**ID** GT-08.04

**Parent** [L3 — Progress, history and profile](l3-progress-history-and-profile.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection. Proposed for Sprint 4 (December 31, 2026–January 13, 2027).

**Priority** High

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend and backend

**Scope** Calculate progress from saved workouts using the rules accepted in GT-08.01, with no stored counter. Show the progress summary and month calendar from prototype screen 16, adapted to the accepted rule.

**Depends on** GT-08.01 and GT-08.02.

## Acceptance criteria

- Given qualifying workouts in the current week and month, when Progress opens, then the counts, targets and calendar days match the accepted rule.
- Given two workouts on one date or sets on both sides of midnight, when progress is calculated, then each qualifying local date counts once.
- Given a workout uploads late, when progress is read again, then it counts toward the date it was recorded on.
- Given the plan was reset or replaced, when an earlier period is shown, then it uses the target that applied to that period.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. For screens, match the named prototype screen and accepted updates, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

`GET /api/workouts/progress` calculates workout days from recorded activity and stores no counter. A PostgreSQL test covers 3 of 5 and 2 of 5 exercises, two workouts on one date, sets on both sides of midnight in India, a late upload, and a replaced plan that keeps last week's target. Progress shows the week, last week, and a month calendar with day numbers, adapted from prototype screen 16.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Earlier goal rules](../../../../epic-3/archive/pre-2026-12-07/epic-3-decisions.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/69

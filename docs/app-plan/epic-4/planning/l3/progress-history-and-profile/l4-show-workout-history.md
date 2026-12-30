# L4 — Show the workout history

**ID** GT-08.02

**Parent** [L3 — Progress, history and profile](l3-progress-history-and-profile.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection. Proposed for Sprint 4 (December 31, 2026–January 13, 2027).

**Priority** High

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend and backend

**Scope** Add an authenticated, paginated read of the account's saved workouts, newest first. Enable the Progress tab and show the history list from prototype screen 16 with focus, date, active minutes, completed exercises and result label. Include workouts still waiting on this phone and mark them as not uploaded.

**Depends on** GT-08.01, GT-07.04 and GT-07.05.

## Acceptance criteria

- Given the user has saved workouts, when they open Progress, then the list shows the newest first using the date and time zone recorded with each workout.
- Given a finished workout has not uploaded, when the list is shown, then it appears once with its upload state and is not duplicated after upload.
- Given another account's workouts exist, when history is read, then none of them are returned.
- Given there are no workouts, the read fails or the phone is offline, when Progress opens, then each case shows its own message and recovery action.
- Given more workouts exist than one page holds, when the user continues, then older workouts load without gaps or repeats.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. For screens, match the named prototype screen and accepted updates, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

`GET /api/workouts` returns 20 workouts at a time, newest first, and continues after the last one shown. Results count main exercises only, with the accepted target rule applied to the targets recorded at Start. A PostgreSQL test covers paging across 45 workouts with equal start times, target results, and account scope. Browser tests cover recorded dates, older pages, and the empty, failed and offline states. The offline test on the production build shows one workout once before and after it uploads. The list was inspected at 320px and 390px against prototype screen 16, and checked for overflow at desktop width. Rows open the summary only while a workout is on this phone; GT-08.03 adds the past-workout screen.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Earlier goal rules](../../../../epic-3/archive/pre-2026-12-07/epic-3-decisions.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/67

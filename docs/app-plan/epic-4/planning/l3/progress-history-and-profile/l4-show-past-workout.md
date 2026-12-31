# L4 — Show a past workout with target and actual sets

**ID** GT-08.03

**Parent** [L3 — Progress, history and profile](l3-progress-history-and-profile.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection. Proposed for Sprint 4 (December 31, 2026–January 13, 2027).

**Priority** High

**Estimate** 4 focused hours, draft for sprint sizing.

**Area** Frontend and backend

**Scope** Add an account-scoped read of one saved workout and the read-only screen from prototype screen 17. Show location, date, active minutes, volume, and each section. Main exercises show the recorded target beside the actual sets. Warm-ups and stretches show completion.

**Depends on** GT-08.01 and GT-08.02.

## Acceptance criteria

- Given the plan, exercise stage or targets changed later, when a past workout opens, then it shows the exercises, targets and values recorded at the time.
- Given a set was above, on or below its target, when it is shown, then the result uses text as well as color.
- Given a workout belongs to another account or does not exist, when it is requested, then the server returns the same not-found response.
- Given the workout is still on this phone and the user is offline, when it opens from history, then its recorded activity is shown.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. For screens, match the named prototype screen and accepted updates, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

`GET /api/workouts/:id` returns the sections, targets and sets recorded with the workout. Another account's workout and a missing one give the same 404. A copy on this phone opens without a connection. Each set states its result in words, such as "on target" or "−2 reps". A PostgreSQL test covers a renamed exercise, recorded targets and account scope. The screen was compared with prototype screen 17 using a real workout. Personal bests are left out, so the third figure shows active minutes.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Earlier goal rules](../../../../epic-3/archive/pre-2026-12-07/epic-3-decisions.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/68

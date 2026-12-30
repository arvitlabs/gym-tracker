# L4 — Verify the complete workout flow on phones

**ID** GT-06.08

**Parent** [L3 — Today and workout logging](l3-today-and-workout-logging.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** Medium

**Estimate** 2 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Turn the workout acceptance criteria into integrated checks and inspect Today, Active Workout, Workout List, and Workout Complete at 320px, 390px, and desktop widths. Follow the shared theme, typography, existing MUI/shadcn controls, and keyboard accessibility instructions.

**Depends on** GT-06.02–GT-06.07 and GT-07.03 durable saving.

## Acceptance criteria

- Given an authenticated user has a seeded plan, when the complete start/log/navigate/finish flow is exercised, then the saved activity and summary agree.
- Given each supported viewport, when the workout controls are inspected, then text wraps, touch controls remain reachable, and keyboard focus is visible.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

The start, log, navigate and finish flow ran against a seeded plan, and the saved server activity matched the phone. Today, Active Workout, Workout List and Workout Complete were inspected at 320px, 390px and desktop widths in Chromium. An automated check at 320px confirms visible keyboard focus and controls of at least 40px on the workout screen.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/52

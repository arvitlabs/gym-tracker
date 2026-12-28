# L4 — Show today's scheduled workout

**ID** GT-06.02

**Parent** [L3 — Today and workout logging](l3-today-and-workout-logging.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** High

**Estimate** 3 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Render Today from the active plan using the user's local day. Show focus, sections, resolved exercises, and Start or Resume. A rest day shows walking only. Apply the accepted Release 1 location availability and profile default before Start.

**Depends on** GT-06.01, GT-02.06 plan generation, and GT-03.01 active-plan reads.

## Acceptance criteria

- Given a training day in the active plan, when Today opens, then the scheduled workout and its current resolved exercises appear.
- Given a rest day, when Today opens, then walking-only content appears.
- Given a plan read is loading, fails, or returns no active plan, when Today renders, then it shows an appropriate loading, retry, or onboarding/plan action.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

Today now reads the account's active schedule, shows its current resolved exercises and targets, and presents walking guidance only on rest days. Start is displayed but stays disabled until GT-06.03 creates a real workout session; Resume depends on that session lifecycle. The location remains Gym while Home content is unavailable. Browser coverage includes training, rest, read failure, retry, missing plan and narrow layouts.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/46

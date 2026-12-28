# L4 — Confirm the workout session contract

**ID** GT-06.01

**Parent** [L3 — Today and workout logging](l3-today-and-workout-logging.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** High

**Estimate** 2 focused hours, draft for sprint sizing.

**Area** Planning with frontend and backend impact

**Scope** Review the current spec against the implemented plan resolver and schema. Record the accepted session fields, exercise/track/stage snapshots, local date/time zone ownership, section logging methods, and gym-only location availability. List the exact migrations and prototype updates required. Ask the user to settle outstanding product or persistence choices before dependent implementation.

**Depends on** GT-02.05 seed content and GT-03 plan/stage behavior. Existing decisions and implementation must be reconciled with the December model.

## Acceptance criteria

- Given the spec, resolver, schema, and earlier snapshot rules differ, when the contract is reviewed, then agreed behavior and unresolved choices are recorded in the decision log with the required schema and screen changes.
- Given an open choice affects session persistence or unsupported Home selection, when the contract is accepted, then the user's decision is recorded before dependent code is implemented.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/45

## Contract review

The [workout session contract draft](../../../../epic-3/workout-session-contract.md) records the implemented baseline, schema gaps, required screen updates and the accepted logging, time-zone, timer and rest-day choices. The user accepted suggestion-only rest-day walking. Timer and reps-only controls have been updated in the prototype. Production implementation and lifecycle dependencies are listed in the contract.

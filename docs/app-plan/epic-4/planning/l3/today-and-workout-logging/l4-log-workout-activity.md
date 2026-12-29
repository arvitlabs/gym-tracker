# L4 — Record sets and completed workout items

**ID** GT-06.04

**Parent** [L3 — Today and workout logging](l3-today-and-workout-logging.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** High

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Provide the accepted controls for actual kg, reps, and completed sets in main items and completion controls for shared warm-up/cool-down items. Keep actual values distinct from targets. Preserve progress while navigating within the session.

**Depends on** GT-06.03 and the section/target-type decisions accepted in GT-06.01.

## Acceptance criteria

- Given a user records valid actual reps and weight and marks a set done, when they navigate away and back within the session, then the entered values and completion state remain.
- Given actual weight differs from the target or is explicitly 0 kg, when it is saved, then the actual value remains distinct from the target.
- Given a completion-only item, when the user marks it done, then the app records completion using its accepted method without requiring irrelevant weight fields.
- Given invalid numeric input, when the user tries to save it, then the field explains the error and valid recorded activity is preserved.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

The active workout now logs actual reps and kg per set in the account-owned phone draft, with 0 kg distinct from an unset value. Reps-only exercises omit weight; warm-up and cool-down movements use a completion toggle. Users can add or delete sets. Invalid entries show field errors without replacing valid saved activity. The controls follow the workout prototype and use existing shadcn inputs and buttons. Browser coverage checks logging, reload, invalid values, 0 kg, and 320px/390px/desktop reflow. Final upload remains in GT-07.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/48

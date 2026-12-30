# L4 — Show the workout list and jump to an item

**ID** GT-06.05

**Parent** [L3 — Today and workout logging](l3-today-and-workout-logging.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** Medium

**Estimate** 2 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Show all session items grouped in their recorded sections, with completion state. Let the user jump between the workout list and a selected item.

**Depends on** GT-06.03 and GT-06.04.

## Acceptance criteria

- Given a session with completed and remaining items, when the workout list opens, then its section order and item statuses match the session.
- Given the user selects an item, when the app opens it, then the same session and recorded values remain available.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

The active workout opens a bottom sheet using the prototype's section order, color-coded completion rings, section counts, and per-exercise set progress. Selecting an item updates the saved current exercise while retaining logged values. The list uses the session snapshot rather than re-reading a changed plan. Browser coverage checks section order, completed and partial statuses, jumping between items, and preserved actual reps and kg.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/49

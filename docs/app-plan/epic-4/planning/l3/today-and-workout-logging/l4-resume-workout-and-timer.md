# L4 — Resume the active workout and its timer

**ID** GT-06.06

**Parent** [L3 — Today and workout logging](l3-today-and-workout-logging.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** Medium

**Estimate** 3 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Expose Resume from Today and keep one session timer while moving between app screens. Pause when leaving the active workout screen or hiding the app and resume on returning, as accepted in GT-06.01. Save accumulated active duration separately from start/end timestamps. Reload and offline persistence are implemented in GT-07.03; older-day abandonment follows GT-07.01.

**Depends on** GT-06.03 and GT-06.04.

## Acceptance criteria

- Given the user leaves an active workout for another app screen, when they choose Resume, then the same session opens with its logged sets.
- Given the user navigates repeatedly, when the timer renders, then it belongs to the single session and navigation does not create additional timers.
- Given the app is hidden or the user is on another screen, the timer stays paused and excludes that interval from the active duration.
- Given the user returns to the visible active workout screen, the same timer resumes from its accumulated active duration.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

Today resumes the account's single phone-local draft at its saved exercise. The workout timer accumulates active milliseconds once, pauses while the exercise list is open, on another app screen, or while the document is hidden, then resumes from the saved duration. Browser coverage checks logged set values and session identity across repeated Resume actions, the exercise guide, hidden-page time, and unchanged saved duration while away. Completed-session upload and retry remain in GT-07.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/50

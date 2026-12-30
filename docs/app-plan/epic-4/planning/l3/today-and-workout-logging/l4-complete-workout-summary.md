# L4 — Finish the workout and show its summary

**ID** GT-06.07

**Parent** [L3 — Today and workout logging](l3-today-and-workout-logging.md)

**Board issue type** Task

**Status** In progress

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** High

**Estimate** 4 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Finalize the session snapshot and render Workout Complete using recorded activity, including completed item/set counts, trained muscle areas, and volume where valid for the recorded target type. Wire durable saving to GT-07.03 and sync acknowledgment to GT-07.05. Progress/streak/PR feedback requires its own accepted rules before activation.

**Depends on** GT-06.03–GT-06.06, the accepted snapshot contract, and GT-07.03 for durable completion.

## Acceptance criteria

- Given a user finishes a session with partial activity, when the summary opens, then it reports what was actually completed rather than all planned targets.
- Given the user taps Finish again, when completion is handled, then the same completed session is shown.
- Given the session is queued locally for sync, when the summary renders, then it distinguishes saved-on-device from server-confirmed saving.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

The workout screen now offers Finish on the last exercise, with confirmation for incomplete activity. It atomically moves the account-owned draft into a completed phone-local record and opens a summary calculated from logged sets, completed exercises, primary muscle areas, valid kg volume, and active timer duration. Browser checks cover double Finish with one completed record, retained target and actual values, trained muscles excluding untouched exercises, summary reload, and 320px/390px/desktop reflow. The summary explicitly says server upload is not available yet. GT-07.01, GT-07.03 and GT-07.05 still need to settle and implement upload, acknowledgment, and retry before this task is fully done.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/51

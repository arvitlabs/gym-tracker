# L4 — Retry pending uploads and show sync state

**ID** GT-07.05

**Parent** [L3 — Offline workouts and sync](l3-offline-workouts-and-sync.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** High

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Connect a durable per-account pending queue to the ingestion API. Retry eligible sessions on reconnect/app resume, retain local history after acknowledgment, and show queued, syncing, confirmed, or failed/conflict state. Reuse existing request and session utilities.

**Depends on** GT-07.03 and GT-07.04.

## Acceptance criteria

- Given a session is saved offline, when connectivity returns, then it uploads and becomes server-confirmed after acknowledgment.
- Given the server commits but acknowledgment is lost, when the client retries, then one workout remains on the server and the queued session is retained until acknowledgment.
- Given validation or a payload conflict fails repeatedly, when the queue is processed, then the app exposes the error and retains the session for recovery without endlessly retrying it as a temporary network failure.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

Finished workouts upload after Finish, on opening, reconnecting, returning to the app, and every minute while open. Browser checks cover offline then online, a lost reply, a server error that stays pending, and a rejected workout that shows the reason and retries only when asked. Today and the summary show the upload state.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/58

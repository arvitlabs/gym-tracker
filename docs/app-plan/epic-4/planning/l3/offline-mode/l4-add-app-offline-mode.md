# L4 — Add one offline mode for the whole app

**ID** GT-09.02

**Parent** [L3 — Offline mode and staying signed in](l3-offline-mode.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend

**Scope** Add one shared connection state that every feature reads: online, no signal, or offline mode. Confirm a real connection with the existing health check instead of trusting the phone's signal flag. Replace the separate checks across the app. Return to online automatically when the server can be reached again, and start waiting uploads.

**Depends on** GT-09.01, GT-03.03 and GT-07.05.

## Acceptance criteria

- Given the phone reports a signal but the server cannot be reached, when the app checks, then it treats the connection as lost.
- Given offline mode is on, when any screen opens, then it uses saved data or explains that it needs a connection, without failed requests.
- Given offline mode is on and the server can be reached again, when the app checks, then every screen returns to online and waiting workouts and day moves upload once.
- Given the app is closed and reopened while offline mode is on, when there is still no connection, then it stays in offline mode.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the existing screens, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

`frontend/src/lib/connection.ts` holds one state: online, lost or offline. It asks the existing health endpoint when the signal changes, when a request gets no answer, and every 10 seconds while disconnected. All features read it. Browser tests on the production build cover a phone that reports a signal but reaches no server, no other requests in offline mode across all tabs, reopening the app, and returning by itself. Onboarding, before a plan exists, still needs a connection and shows no prompt.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/77

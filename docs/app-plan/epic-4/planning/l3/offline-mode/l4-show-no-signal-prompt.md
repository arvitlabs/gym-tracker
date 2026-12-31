# L4 — Show the no-signal prompt and workout banner

**ID** GT-09.03

**Parent** [L3 — Offline mode and staying signed in](l3-offline-mode.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 4 focused hours, draft for sprint sizing.

**Area** Frontend

**Scope** When the connection is lost outside a workout, show a No signal prompt with Try again and Go offline. During a workout, show a small banner and let logging continue. Show a clear offline label on every screen in offline mode, and a short message when the app is back online. The prototype has no design for these, so follow the existing sheets and status styles.

**Depends on** GT-09.02.

## Acceptance criteria

- Given the connection is lost on Today, Plan, Progress or Profile, when the app notices, then the prompt offers Try again and Go offline.
- Given the user taps Try again, when the server still cannot be reached, then the prompt stays and says so. When it can be reached, the prompt closes.
- Given a workout is open, when the signal comes and goes, then only the banner changes and typed values, logged sets and the timer are not interrupted.
- Given no plan was ever downloaded, when the user chooses to go offline, then the app explains that it must connect once first.
- Given a keyboard or screen reader is used, when the prompt or banner appears, then it is announced and the prompt manages focus.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the existing screens, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

Browser tests cover both choices, a failed retry, keyboard focus, and three signal drops during a workout that leave typed values, focus and logged sets alone. Leaving the workout without a signal asks as usual. The prompt, banner and offline label were inspected at 320px, 390px and desktop width.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/78

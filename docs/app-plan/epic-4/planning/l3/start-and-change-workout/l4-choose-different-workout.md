# L4 — Choose a different workout for today

**ID** GT-10.04

**Parent** [L3 — Start and change workout](l3-start-and-change-workout.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend

**Scope** List the week’s workouts in the sheet and say what each choice does to the week. Open it from Change workout on Today and from Use this workout today on Plan. Work offline.

**Depends on** GT-10.02 and GT-10.03.

## Acceptance criteria

- Given a workout planned for later this week, when the user starts it today, then the two workouts swap days.
- Given a workout already done or planned earlier this week, when the user starts it, then it is an extra session and the week stays as planned.
- Given a rest day, when the user starts a later workout, then online it moves to today, and offline it is an extra session.
- Given the app is offline, when the user swaps and starts, then it works at once and the swap syncs once on reconnect.
- Given the schedule changed on another device, when the user starts, then nothing starts and the sheet shows the updated week.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the prototype, reuse theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

Browser tests cover a swap, extra sessions, Plan’s button, a rest day online and offline, and a schedule changed elsewhere. A test with the real API swaps offline and confirms the server applies it once.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/88

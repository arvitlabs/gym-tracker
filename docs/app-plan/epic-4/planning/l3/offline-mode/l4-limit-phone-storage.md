# L4 — Keep only what the phone needs

**ID** GT-09.04

**Parent** [L3 — Offline mode and staying signed in](l3-offline-mode.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend

**Scope** Always keep the downloaded plan, the running workout and the last progress from the server. Remove a finished workout once the server confirms it. Remove one that has not uploaded 14 days after it was finished, including a rejected one, after a warning on Today and one last upload attempt. Keep the finished summary open after its copy is removed.

**Depends on** GT-09.02, GT-07.03, GT-08.04 and GT-08.05.

## Acceptance criteria

- Given a finished workout uploads, when the server confirms it, then its copy leaves the phone and the open summary, history and progress still show it.
- Given the app goes offline after a workout uploaded, when Today opens, then it still shows the workout as done and the last known weekly and monthly counts.
- Given a workout has not uploaded for 14 days, when the app opens, then it tries to upload once more before removing it. Without a connection it waits until it can try.
- Given a workout is close to removal, when Today opens, then it says so and when.
- Given an unfinished workout of any age, when cleanup runs, then it is kept.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the existing screens, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

The phone keeps the plan, the running workout and the last progress. Browser tests cover removal after upload, a summary that reopens from the server, the warning in the last week, server trouble past the limit, and an upload after five weeks. A workout refused for the first time stays at least one more day so the warning can be seen. Without a connection, a workout stays past 14 days until one attempt is possible.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/79

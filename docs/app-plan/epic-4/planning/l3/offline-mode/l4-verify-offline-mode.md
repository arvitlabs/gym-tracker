# L4 — Verify offline mode on phones

**ID** GT-09.07

**Parent** [L3 — Offline mode and staying signed in](l3-offline-mode.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** Medium

**Estimate** 3 focused hours, draft for sprint sizing.

**Area** Frontend and backend

**Scope** Exercise the full flow on the production build with the real API: signal loss on each screen and during a workout, going offline, finishing, returning online, storage cleanup and a lost session refresh.

**Depends on** GT-09.02 to GT-09.06.

## Acceptance criteria

- Given a workout starts online and loses signal, when it is finished in offline mode and the signal returns, then it uploads once and its copy leaves the phone.
- Given the signal comes and goes several times, when the user keeps working, then no logged set or sign-in is lost.
- Given another account signs in, when offline mode is used, then nothing from the earlier account is shown.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the existing screens, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

Seven tests run the production build against the real API and a temporary database, including on a slowed machine. They cover offline finish, a lost upload reply, flickering signal, an unreachable server, account switching and a lost session refresh. No physical phone was tested.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/82

# L3 — Offline mode and staying signed in

**ID** GT-09

**Parent** [L2 — Phase 1 MVP](../../l2/phase-1-mvp.md)

**Board issue type** Epic

**Status** In review

**Iteration** Unset until sprint selection.

**Outcome** A user always knows whether the app is online, can choose to work offline when the signal drops, and never loses a workout or their sign-in because of it.

**Done when** Every screen reads one offline mode, the no-signal prompt and workout banner work, the phone keeps only what offline use needs, and a dropped connection neither signs the user out nor loses activity.

**Scope** One connection state for the app, the no-signal prompt and banner, phone storage limits, session refresh after a lost reply, and exercise-stage changes during a workout. New offline abilities can build on this mode later.

**Draft task estimate** 26 focused hours. Refine during sprint selection.

**First end-to-end slice** Lose the signal on Today → see the prompt → go offline → start and finish the workout → signal returns → the workout uploads and its copy leaves the phone.

## L4 tasks in dependency order

1. [GT-09.01 — Confirm the offline mode rules](l4-confirm-offline-mode-rules.md)
2. [GT-09.02 — Add one offline mode for the whole app](l4-add-app-offline-mode.md)
3. [GT-09.03 — Show the no-signal prompt and workout banner](l4-show-no-signal-prompt.md)
4. [GT-09.04 — Keep only what the phone needs](l4-limit-phone-storage.md)
5. [GT-09.05 — Stay signed in after a lost session refresh](l4-keep-session-after-lost-refresh.md)
6. [GT-09.06 — Change exercise stage during a workout](l4-change-stage-during-workout.md)
7. [GT-09.07 — Verify offline mode on phones](l4-verify-offline-mode.md)

## Accepted rules

1. **No signal.** Outside a workout, a prompt offers Try again and Go offline. During a workout, only a small banner appears and logging continues.
2. **Back online.** The app returns by itself when the server can be reached, then uploads what is waiting.
3. **Always on the phone.** The plan, the running workout and the last progress result.
4. **Finished workouts.** Removed once uploaded. Removed after 14 days when not uploaded, after a warning and one last attempt.
5. **Sign-in.** A connection lost during a refresh must not sign the user out.
6. **During a workout.** Exercise stages can change. Edited targets apply from the next workout.

## AI rules to apply

React feature boundary, state ownership and effects, server data and cache, loading and error recovery, session transition and accessibility rules. NestJS authentication session, token storage, migration, concurrency and backend testing rules. Read only the ones each task needs, starting from the shared `RULES-INDEX.md`.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/75

# L3 — Start and change workout

**ID** GT-10

**Parent** [L2 — Phase 1 MVP](../../l2/phase-1-mvp.md)

**Board issue type** Epic

**Status** In review

**Iteration** Unset until sprint selection.

**Outcome** A user can start today’s workout from any main screen, or do a different one, without losing what they already logged.

**Done when** The round Start button and Use this workout today work, a different workout can be started online and offline, and changing a running workout asks before anything is lost.

**Scope** The prototype’s Start sheet, the week’s workout choices, day swaps on Start, extra sessions, and changing a running workout. Custom workouts outside the plan are later work.

**Draft task estimate** 23 focused hours. Refine during sprint selection.

**First end-to-end slice** Finish one exercise → Change workout → pick another → Save it and change → the new workout opens and the first one is in history.

## L4 tasks in dependency order

1. [GT-10.01 — Confirm the start and change rules](l4-confirm-start-and-change-rules.md)
2. [GT-10.02 — Show which workouts are done this week](l4-show-workouts-done-this-week.md)
3. [GT-10.03 — Open the Start sheet from the round button](l4-open-start-sheet.md)
4. [GT-10.04 — Choose a different workout for today](l4-choose-different-workout.md)
5. [GT-10.05 — Change a running workout](l4-change-running-workout.md)
6. [GT-10.06 — Verify starting and changing workouts](l4-verify-start-and-change.md)

## Accepted rules

1. **Start.** The round button opens a sheet with today’s workout. An unfinished workout is resumed.
2. **Later this week.** Starting it today swaps it with today’s workout.
3. **Done or earlier this week.** An extra session. The week stays as planned.
4. **Rest day.** A later workout moves to today online. Offline it is an extra session.
5. **Running workout.** With logged activity the app asks to keep going, save it or discard it.

## AI rules to apply

React feature boundary, composition, state ownership and effects, server data and cache, mutations, loading and error recovery, shared UI and accessibility rules. NestJS feature architecture, response contract, Prisma query and backend testing rules. Read only the ones each task needs, starting from the shared `RULES-INDEX.md`.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/84

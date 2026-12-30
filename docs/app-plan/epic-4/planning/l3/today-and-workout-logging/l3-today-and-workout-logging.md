# L3 — Today and workout logging

**ID** GT-06

**Parent** [L2 — Phase 1 MVP](../../l2/phase-1-mvp.md)

**Board issue type** Epic

**Status** In review

**Iteration** Sprint 3 (December 17–30, 2026)

**Outcome** A signed-in user can open today's workout, start one session, record their activity, and finish with an accurate session summary.

**Done when** Screens 11–14 work against the accepted muscle-part and track model. Completed activity and the exercise, location, stage, and targets used remain available after completion. Relevant acceptance and risk checks pass.

**Scope** The five-day gym release, shared warm-up and cool-down items, main exercise logging, a session timer, the workout list, and the session summary. Home availability and unsupported-location behavior require confirmation in GT-06.01. Progress metrics whose rules are still open remain a separate dependency.

**Draft task estimate** 26 focused hours, including the decision and verification tasks below. Refine during sprint selection against the existing release baseline.

**First end-to-end slice** Today → start the scheduled gym workout → log a set → finish and show its recorded activity. GT-07 adds offline availability and duplicate-safe server sync.

## L4 tasks in dependency order

1. [GT-06.01 — Confirm the workout session contract](l4-confirm-workout-session-contract.md)
2. [GT-06.02 — Show today's scheduled workout](l4-show-todays-workout.md)
3. [GT-06.03 — Start a workout with saved targets](l4-start-workout-session.md)
4. [GT-06.04 — Record sets and completed workout items](l4-log-workout-activity.md)
5. [GT-06.05 — Show the workout list and jump to an item](l4-navigate-workout-list.md)
6. [GT-06.06 — Resume the active workout and its timer](l4-resume-workout-and-timer.md)
7. [GT-06.07 — Finish the workout and show its summary](l4-complete-workout-summary.md)
8. [GT-06.08 — Verify the complete workout flow on phones](l4-verify-workout-flow.md)

## Planning notes

The current L2 text and prototype retain earlier release assumptions. The current decision log and approved gym content govern this batch. The first decision task records outstanding choices before dependent implementation. The Epic and all eight tasks are selected for Sprint 3 as Todo. Assignee remains unset.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/44

# L3 — Offline workouts and sync

**ID** GT-07

**Parent** [L2 — Phase 1 MVP](../../l2/phase-1-mvp.md)

**Board issue type** Epic

**Status** In review

**Iteration** Sprint 3 (December 17–30, 2026)

**Outcome** A user can reopen a downloaded workout offline, keep their recorded activity, and sync it safely after reconnecting or signing back in.

**Done when** The agreed local session lifecycle and upload contract are documented, downloaded content is account-scoped, sessions survive reloads, retrying an upload preserves a single history record, and account switching or expired authentication preserves ownership and data.

**Scope** Offline PWA availability, downloaded workout data, durable active/completed sessions, a pending upload queue, authenticated ingestion, retry/conflict feedback, and lifecycle verification. Reuse the existing GT-03 offline schedule functionality when connecting the workout flow.

**Draft task estimate** 30 focused hours, including the decision and verification tasks below. Refine during sprint selection against the existing release baseline.

**First end-to-end slice** Download the gym workout online → go offline → record activity → reopen the app → finish → reconnect → verify a single saved server session.

## L4 tasks in dependency order

1. [GT-07.01 — Confirm the offline session and sync lifecycle](l4-confirm-offline-session-lifecycle.md)
2. [GT-07.02 — Make the app and downloaded workout available offline](l4-make-workout-available-offline.md)
3. [GT-07.03 — Persist active and completed sessions by account](l4-persist-account-workout-sessions.md)
4. [GT-07.04 — Accept a workout upload once](l4-accept-workout-upload-once.md)
5. [GT-07.05 — Retry pending uploads and show sync state](l4-retry-pending-workout-uploads.md)
6. [GT-07.06 — Preserve pending workouts through sign-out and reauthentication](l4-preserve-queue-through-reauthentication.md)
7. [GT-07.07 — Handle abandoned workouts using the agreed lifecycle](l4-handle-abandoned-workouts.md)
8. [GT-07.08 — Verify offline recovery and duplicate-safe sync](l4-verify-offline-workout-recovery.md)

## Planning notes

The current L2 text and prototype retain earlier release assumptions. The current decision log and approved gym content govern this batch. The first decision task records outstanding choices before dependent implementation. The Epic and all eight tasks are selected for Sprint 3. All eight tasks are implemented and verified; the branch awaits review. Assignee remains unset.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/53

# Current model decisions and open conflicts

December 7, 2026

Use the [new spec](../epic-1/Gym-Tracker-Spec-v3.md) and [data model](data/model/v1-2026-12-07/Gym-Tracker-Data-Model-v1.md) for conceptual structure. The [previous decision log](archive/pre-2026-12-07/epic-3-decisions.md) retains infrastructure, authentication, sync, and implementation history for selective review.

## Current structure

- One template per day count, starting with the five-day gym plan.
- Main plan items reference muscle parts. Track and current stage resolve the actual exercise.
- Gym and home tracks hold separate user stage and working-weight state.
- Experience initializes track stages. Location defaults from profile and can change per day before Start.
- Flags filter conditional fixed items. Resolve equipment compatibility and deduplicate daily exercises.
- Rest days contain walking only. Final phase boundaries follow content and schema preparation.

## Resolve during schema review

- The new documents specify streaks/freezes, while earlier decisions use workout-day goals. Confirm which behavior governs.
- The new signup model requires unique email and phone/password access. Confirm how existing optional-email and OTP behavior should evolve.
- The new content tables illustrate readable string IDs. Reconcile these with the earlier UUID policy and existing database IDs.
- Specify historical exercise/target snapshots, timezone/date ownership, immutable stage references, and retry/conflict handling.
- Confirm whether in-progress sessions sync, and how abandonment/auto-close works. The older implementation decisions upload finalized sessions only.
- Define fixed-item equipment substitutions, deduplication precedence, and supported dose fields.
- Confirm template versioning and whether user plans copy content or reference immutable versions.
- Decide flags, home support, body-weight logs, and best lifts activation in the revised phase split.

Keep existing infrastructure and account-isolation practices under review alongside the new product behavior.

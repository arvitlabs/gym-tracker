# Schema review for the December model

December 7, 2026 · Restart after content preparation

The [new data model](data/model/v1-2026-12-07/Gym-Tracker-Data-Model-v1.md) is the conceptual proposal. Existing Prisma models and migrations describe the earlier implementation. The [previous seven-batch walkthrough](archive/pre-2026-12-07/epic-3-schema-review.md) remains historical.

## Content preparation first

The [December 25 seed candidates](data/seeds/v1-r2-2026-12-25/README.md) already contain muscles, muscle parts, exercises, tracks, stages, flags, and the five-day slot template. Review content choices and unresolved model compatibility before finalizing the schema. The [research library](library/README.md) supports movement matching.

## New review order

1. Library — Muscle, MusclePart, Exercise, Flag. Review identities, muscle associations, equipment, target types, and home fallbacks.
2. Progression content — Track, Stage. Review muscle-part/location uniqueness, stage ordering, experience start stages, dose fields, and versioning.
3. Template content — PlanTemplate, PlanDay, Section, PlanItem. Review SLOT/FIXED/CUE validation, flags, dose structure, and immutable versions.
4. Accounts and user configuration — User, Profile, UserFlag. Review existing authentication compatibility, default location, timezone, and flags.
5. Personal plans — UserPlan, UserPlanDay, UserItemOrder. Review schedule changes, resets, item ownership, and offline conflicts.
6. Personal progression — UserTrackState, StageChange. Review stage membership, working weight, gym/home isolation, and historical references.
7. Workout history and progress — WorkoutSession, SetLog, BodyWeightLog. Review resolved exercise and target snapshots, sync retries, actual measurements, period calculation, and the consistency behavior decision.

For each batch, explain all columns with dummy data, relationships, constraints, and normal queries. Confirm decisions before applying schema changes. Then validate 10–15 application queries, plan migrations from the existing database, and revise the release phases and backlog.

## Remaining decisions

See [current conflicts](epic-3-decisions.md). The earlier table-by-table review does not approve the December model. Begin Batch 1 after the content list is prepared.

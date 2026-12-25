# Gym Tracker current checkpoint

December 7, 2026

The [December spec](app-plan/epic-1/Gym-Tracker-Spec-v3.md) and [data model](app-plan/epic-3/data/model/v1-2026-12-07/Gym-Tracker-Data-Model-v1.md) define the current conceptual model. Main plan items target muscle parts. Tracks combine a muscle part and location, and their stages resolve the exercise and targets. Experience selects starting stages. Profile location is a default, with a day-specific choice before Start. User flags control conditional items. Rest days are walking-only.

## Next work

The [current seed candidates](app-plan/epic-3/data/seeds/v1-r2-2026-12-25/README.md) contain the five-day gym content and confirmed exercise setups. Review remaining content choices, reconcile the model, and then update Prisma and the importer. Revise phase boundaries and delivery plans after schema review.

Reusable references live in the [exercise research library](app-plan/epic-3/library/README.md). Superseded seeds, the direct-exercise beginner plan, and earlier model revisions are grouped under [outdated data](app-plan/epic-3/data/outdated/README.md).

## Existing implementation

Frontend, backend, migrations, and sprint records already exist. They predate this conceptual change and require an impact review before implementing the new model. Existing migration history remains available.

## Reference and history

- [Schema review restart](app-plan/epic-3/epic-3-schema-review.md).
- [Decisions and conflicts](app-plan/epic-3/epic-3-decisions.md).
- [Prototype changes for later](app-plan/epic-2/prototype/v3-update-checklist.md).
- [Outdated docs](outdated/README.md), including the previous spec, screen notes, and review checkpoints.
- [Sprint worklogs](app-plan/epic-5/sprints/README.md) retain implementation history.

Application epics, delivery plans, and sprint records are grouped in [app-plan](app-plan/README.md). Epic 4 remains active planning and needs alignment with the December model.

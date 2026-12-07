# Gym Tracker current checkpoint

December 7, 2026

The [December spec](app-plan/epic-1/Gym-Tracker-Spec-v3.md) and [data model](app-plan/epic-3/data/model/v1-2026-12-07/Gym-Tracker-Data-Model-v1.md) define the current conceptual model. Main plan items target muscle parts. Tracks combine a muscle part and location, and their stages resolve the exercise and targets. Experience selects starting stages. Profile location is a default, with a day-specific choice before Start. User flags control conditional items. Rest days are walking-only.

## Next work

Prepare the five-day gym content in this order.

1. Define Muscle and MusclePart.
2. Recut the existing five-day plan into muscle-part slots and fixed warm-up/cool-down items.
3. Prepare strength and supporting exercises with equipment and target types.
4. Fill gym tracks and stages, including the missing first upper-chest incline machine stage.
5. Prepare flags and the five-day template.
6. Resolve model questions, finalize the schema, revise phase boundaries, and update delivery plans.

The [exercise library and mappings](app-plan/epic-3/library/exercise-mapping/v1-2026-11-04/README.md) and [five-day content plan](app-plan/epic-3/data/plans/v1-2026-10-30/beginner-5-day-plan-v1.md) supply reusable content. Their previous beginner/intermediate plan organization needs recutting. A standalone mobility document has not been located in this checkout.

## Existing implementation

Frontend, backend, migrations, and sprint records already exist. They predate this conceptual change and require an impact review before implementing the new model. Existing migration history remains available.

## Reference and history

- [Schema review restart](app-plan/epic-3/epic-3-schema-review.md).
- [Decisions and conflicts](app-plan/epic-3/epic-3-decisions.md).
- [Prototype changes for later](app-plan/epic-2/prototype/v3-update-checklist.md).
- [Outdated docs](outdated/README.md), including the previous spec, screen notes, and review checkpoints.
- [Sprint worklogs](app-plan/epic-5/sprints/README.md) retain implementation history.

Application epics, delivery plans, and sprint records are grouped in [app-plan](app-plan/README.md). Epic 4 remains active planning and needs alignment with the December model.

# Current application data

- [Current model](model/v1-2026-12-07/Gym-Tracker-Data-Model-v1.md) defines muscle parts, tracks, stages, slots, and user state.
- [Current seed candidates — revision 2, December 25](seeds/v1-r2-2026-12-25/README.md) contain the shared gym library and five-day slot template. JSON holds structured content and Markdown explains it.
- [Exercise research library](../library/README.md) supports movement identity, source attribution, and media research.
- [Outdated data](outdated/README.md) preserves earlier content and model revisions by date.

One template serves each day count. Main slots resolve through a muscle part and location's track to the user's current stage. Experience initializes track stages. Warm-up and cool-down items can reference fixed exercises.

Review remaining content and model questions before implementing the seed importer or database migration.

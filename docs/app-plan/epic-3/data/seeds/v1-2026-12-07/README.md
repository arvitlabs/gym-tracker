# Seed candidates v1 — December 7, 2026

- [Gym library JSON](gym-library/gym-library-seed-v1.json) and [readable companion](gym-library/gym-library-seed-v1.md). Shared by every plan.
- [Five-day plan JSON](plan-5day/plan-5day-seed-v1.json) and [readable companion](plan-5day/plan-5day-seed-v1.md). Depends on the gym library IDs.

Checked JSON parsing, duplicate IDs within each collection, parent references, exercise muscle-part references, and configured track starting stages. Counts are 6 muscles, 20 parts, 88 exercises, 20 tracks, 45 stages, 3 flags, 1 template, 5 days, 15 sections, and 98 plan items.

These are supplied content candidates awaiting application-schema and content review. They have not been imported into PostgreSQL. Supplied JSON and Markdown files are preserved unchanged.

The revised model adds Exercise.area and PlanTemplate.rules and deduplicates per section. The earlier model is preserved in its dated revision archive. MusclePart homeFallback values are currently null, while the model lists NEAREST or SKIP, so home behavior needs reconciliation. Existing MuscleWiki mapping names and unresolved matches need comparison with these new exercise names before final import.

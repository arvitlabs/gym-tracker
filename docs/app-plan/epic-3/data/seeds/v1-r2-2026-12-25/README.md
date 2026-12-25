# Seed revision 2 — December 25, 2026

Based on the [original supplied seeds](../../outdated/seeds/v1-2026-12-07/README.md).

Confirmed choices update exercise names, equipment, and instructions for step calf raises, dumbbell hip thrusts, straight-bar pushdowns, and rope overhead extensions. The five-day plan keeps the same slot references and exercise IDs. The back-width track retains wide pulldown followed by one-arm dumbbell row.

Calf Stage 1 uses the step with bodyweight, logged as 0 kg added weight. Stage 2 keeps the previous heavier-load and pause progression using the step. The specific added-weight equipment is still open. A machine stage could be added later if selected and available.

The library uses STEP as an equipment tag. Add it to the model's equipment vocabulary during schema review. Other previously recorded seed/model questions remain open. No database import has run.

MuscleWiki page references are now stored on each exercise using muscleWikiUrl, muscleWikiName, match status, and review notes. Related or unverified candidates remain explicitly labelled. See the [full link review](../../../library/exercise-mapping/v1-2026-11-04/gym-seed-link-review-2026-12-25.md).

## Pending-link decision — December 25, 2026

The user accepted leaving the 43 unresolved references pending for now. Keep muscleWikiUrl on every exercise and use null for unresolved URLs. Display “Link pending” in the eventual exercise detail view when the URL is null. Retain candidate URLs, match status, and review notes for later resolution. A pending reference does not remove the exercise from the library or plan.

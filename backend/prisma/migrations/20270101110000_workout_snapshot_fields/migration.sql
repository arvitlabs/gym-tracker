-- Preserve historical location when profiles or plans change later.
ALTER TYPE "LoggingMethod" ADD VALUE 'REPS';

ALTER TABLE "Workout" ADD COLUMN "location" "Location";
UPDATE "Workout" AS w
SET "location" = t."location"
FROM "Plan" AS p
JOIN "PlanTemplate" AS t ON t."id" = p."templateId"
WHERE w."planId" = p."id";
ALTER TABLE "Workout" ALTER COLUMN "location" SET NOT NULL;

-- Older workouts cannot reliably identify the source template item.
ALTER TABLE "WorkoutExercise" ADD COLUMN "sourcePlanItemId" UUID;
ALTER TABLE "WorkoutExercise"
  ADD CONSTRAINT "WorkoutExercise_sourcePlanItemId_fkey"
  FOREIGN KEY ("sourcePlanItemId") REFERENCES "PlanItem"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- A muscle-track stage and a progression target describe different choices.
-- A finalized exercise must be able to retain both references.
ALTER TABLE "WorkoutExercise"
  DROP CONSTRAINT IF EXISTS "WorkoutExercise_one_stage_check";

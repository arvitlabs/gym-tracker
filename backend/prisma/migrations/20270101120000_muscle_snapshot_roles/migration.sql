-- Keep each target's role, muscle and part. Existing text entries stay as JSON strings.
ALTER TABLE "WorkoutExercise"
  ALTER COLUMN "muscleSnapshot" DROP DEFAULT,
  ALTER COLUMN "muscleSnapshot" TYPE JSONB USING COALESCE(to_jsonb("muscleSnapshot"), '[]'::jsonb),
  ALTER COLUMN "muscleSnapshot" SET NOT NULL;

CREATE TABLE "ExerciseTargetSet" (
  "stageId" UUID NOT NULL,
  "position" INTEGER NOT NULL,
  "reps" INTEGER NOT NULL,
  "weightKg" DECIMAL(7,2),
  CONSTRAINT "ExerciseTargetSet_pkey" PRIMARY KEY ("stageId", "position"),
  CONSTRAINT "ExerciseTargetSet_stageId_fkey" FOREIGN KEY ("stageId") REFERENCES "ExerciseStage"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "ExerciseTargetSet_values_check" CHECK ("position" > 0 AND "reps" > 0 AND ("weightKg" IS NULL OR "weightKg" >= 0))
);
INSERT INTO "ExerciseTargetSet" ("stageId", "position", "reps", "weightKg")
SELECT s.id, n, s."targetReps", s."targetWeightKg"
FROM "ExerciseStage" s CROSS JOIN LATERAL generate_series(1, s."targetSets") n;

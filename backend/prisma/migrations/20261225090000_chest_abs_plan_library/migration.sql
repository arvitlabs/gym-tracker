BEGIN;

-- Preserve existing template rows as fixed exercises.
ALTER TABLE "PlanTemplateExercise" RENAME TO "PlanItem";
ALTER TABLE "PlanItem" RENAME CONSTRAINT "PlanTemplateExercise_pkey" TO "PlanItem_pkey";
ALTER TABLE "PlanItem" RENAME CONSTRAINT "PlanTemplateExercise_sectionId_fkey" TO "PlanItem_sectionId_fkey";
ALTER TABLE "PlanItem" RENAME CONSTRAINT "PlanTemplateExercise_exerciseId_fkey" TO "PlanItem_exerciseId_fkey";
ALTER INDEX "PlanTemplateExercise_sectionId_position_key" RENAME TO "PlanItem_sectionId_position_key";

-- CreateEnum
CREATE TYPE "ExerciseKind" AS ENUM ('STRENGTH', 'WARMUP', 'CARDIO', 'STRETCH', 'MOBILITY');

-- CreateEnum
CREATE TYPE "TargetType" AS ENUM ('REPS', 'WEIGHT_REPS', 'BREATHS', 'TIME_PER_SIDE', 'REPS_PER_SIDE', 'TIME');

-- CreateEnum
CREATE TYPE "Equipment" AS ENUM ('BIKE', 'STEP', 'CABLE', 'BENCH', 'FOAM_ROLLER', 'MACHINE', 'DUMBBELL', 'BARBELL', 'BAND', 'BALL');

-- CreateEnum
CREATE TYPE "MuscleRole" AS ENUM ('PRIMARY', 'SECONDARY');

-- CreateEnum
CREATE TYPE "PlanItemType" AS ENUM ('SLOT', 'FIXED', 'CUE');

-- AlterTable
ALTER TABLE "Exercise" ADD COLUMN     "equipment" "Equipment"[] NOT NULL DEFAULT ARRAY[]::"Equipment"[],
ADD COLUMN     "kind" "ExerciseKind",
ADD COLUMN     "muscleWikiReview" JSONB,
ADD COLUMN     "muscleWikiUrl" TEXT,
ADD COLUMN     "source" TEXT,
ADD COLUMN     "targetType" "TargetType",
ALTER COLUMN "experience" DROP NOT NULL;

-- AlterTable
ALTER TABLE "PlanTemplate" ADD COLUMN     "isPublished" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "name" TEXT,
ADD COLUMN     "rules" JSONB,
ALTER COLUMN "experience" DROP NOT NULL;

-- AlterTable
ALTER TABLE "PlanItem" ADD COLUMN     "cueText" TEXT,
ADD COLUMN     "dose" JSONB,
ADD COLUMN     "musclePartId" UUID,
ADD COLUMN     "showIfFlagId" UUID,
ADD COLUMN     "type" "PlanItemType" NOT NULL DEFAULT 'FIXED',
ALTER COLUMN "exerciseId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "WorkoutExercise" ADD COLUMN     "trackStageId" UUID;

-- CreateTable
CREATE TABLE "Muscle" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "Muscle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MusclePart" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "muscleId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "MusclePart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExerciseMusclePart" (
    "exerciseId" UUID NOT NULL,
    "musclePartId" UUID NOT NULL,
    "role" "MuscleRole" NOT NULL,

    CONSTRAINT "ExerciseMusclePart_pkey" PRIMARY KEY ("exerciseId","musclePartId")
);

-- CreateTable
CREATE TABLE "Track" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "musclePartId" UUID NOT NULL,
    "location" "Location" NOT NULL,

    CONSTRAINT "Track_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrackStage" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "trackId" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "exerciseId" UUID NOT NULL,
    "sets" INTEGER NOT NULL,
    "repMin" INTEGER,
    "repMax" INTEGER,
    "timeSec" INTEGER,
    "restSec" INTEGER NOT NULL,
    "effortNote" TEXT NOT NULL,
    "moveOnRule" JSONB,
    "notes" TEXT,

    CONSTRAINT "TrackStage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserTrackState" (
    "userId" UUID NOT NULL,
    "trackId" UUID NOT NULL,
    "stagePosition" INTEGER NOT NULL DEFAULT 1,
    "workingWeightKg" DECIMAL(7,2),
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "UserTrackState_pkey" PRIMARY KEY ("userId","trackId")
);

-- CreateTable
CREATE TABLE "Flag" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "group" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "Flag_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Muscle_code_key" ON "Muscle"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Muscle_position_key" ON "Muscle"("position");

-- CreateIndex
CREATE UNIQUE INDEX "MusclePart_code_key" ON "MusclePart"("code");

-- CreateIndex
CREATE INDEX "MusclePart_muscleId_idx" ON "MusclePart"("muscleId");

-- CreateIndex
CREATE INDEX "ExerciseMusclePart_musclePartId_role_idx" ON "ExerciseMusclePart"("musclePartId", "role");

-- CreateIndex
CREATE UNIQUE INDEX "Track_code_key" ON "Track"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Track_musclePartId_location_key" ON "Track"("musclePartId", "location");

-- CreateIndex
CREATE UNIQUE INDEX "TrackStage_code_key" ON "TrackStage"("code");

-- CreateIndex
CREATE INDEX "TrackStage_exerciseId_idx" ON "TrackStage"("exerciseId");

-- CreateIndex
CREATE UNIQUE INDEX "TrackStage_trackId_position_key" ON "TrackStage"("trackId", "position");

-- CreateIndex
CREATE INDEX "UserTrackState_trackId_stagePosition_idx" ON "UserTrackState"("trackId", "stagePosition");

-- CreateIndex
CREATE UNIQUE INDEX "Flag_code_key" ON "Flag"("code");

-- AddForeignKey
ALTER TABLE "MusclePart" ADD CONSTRAINT "MusclePart_muscleId_fkey" FOREIGN KEY ("muscleId") REFERENCES "Muscle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExerciseMusclePart" ADD CONSTRAINT "ExerciseMusclePart_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "Exercise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExerciseMusclePart" ADD CONSTRAINT "ExerciseMusclePart_musclePartId_fkey" FOREIGN KEY ("musclePartId") REFERENCES "MusclePart"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Track" ADD CONSTRAINT "Track_musclePartId_fkey" FOREIGN KEY ("musclePartId") REFERENCES "MusclePart"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrackStage" ADD CONSTRAINT "TrackStage_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrackStage" ADD CONSTRAINT "TrackStage_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "Exercise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTrackState" ADD CONSTRAINT "UserTrackState_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTrackState" ADD CONSTRAINT "UserTrackState_trackId_stagePosition_fkey" FOREIGN KEY ("trackId", "stagePosition") REFERENCES "TrackStage"("trackId", "position") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "PlanItem" ADD CONSTRAINT "PlanItem_musclePartId_fkey" FOREIGN KEY ("musclePartId") REFERENCES "MusclePart"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanItem" ADD CONSTRAINT "PlanItem_showIfFlagId_fkey" FOREIGN KEY ("showIfFlagId") REFERENCES "Flag"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkoutExercise" ADD CONSTRAINT "WorkoutExercise_trackStageId_fkey" FOREIGN KEY ("trackStageId") REFERENCES "TrackStage"("id") ON DELETE RESTRICT ON UPDATE CASCADE;



ALTER TABLE "PlanItem" ALTER COLUMN "type" DROP DEFAULT,
    ADD CONSTRAINT "PlanItem_content_check" CHECK (
        (type = 'SLOT' AND "musclePartId" IS NOT NULL AND "exerciseId" IS NULL AND "cueText" IS NULL AND dose IS NULL)
        OR (type = 'FIXED' AND "exerciseId" IS NOT NULL AND "musclePartId" IS NULL AND "cueText" IS NULL
            AND (dose IS NULL OR jsonb_typeof(dose) = 'object'))
        OR (type = 'CUE' AND "cueText" IS NOT NULL AND length(trim("cueText")) > 0
            AND "musclePartId" IS NULL AND "exerciseId" IS NULL AND dose IS NULL)
    );

ALTER TABLE "TrackStage" ADD CONSTRAINT "TrackStage_target_check" CHECK (
    position >= 1 AND sets > 0 AND "restSec" >= 0 AND (
        ("repMin" IS NOT NULL AND "repMax" IS NOT NULL AND "repMin" > 0 AND "repMax" >= "repMin" AND "timeSec" IS NULL)
        OR ("timeSec" IS NOT NULL AND "timeSec" > 0 AND "repMin" IS NULL AND "repMax" IS NULL)
    )
);
ALTER TABLE "UserTrackState" ADD CONSTRAINT "UserTrackState_weight_check" CHECK ("workingWeightKg" >= 0);
ALTER TABLE "WorkoutExercise" ADD CONSTRAINT "WorkoutExercise_one_stage_check" CHECK ("stageId" IS NULL OR "trackStageId" IS NULL);

COMMIT;

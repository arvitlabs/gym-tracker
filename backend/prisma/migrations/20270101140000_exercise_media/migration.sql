-- CreateEnum
CREATE TYPE "MediaPurpose" AS ENUM ('MOVEMENT', 'GUIDE');

-- CreateEnum
CREATE TYPE "MediaFormat" AS ENUM ('VIDEO', 'IMAGE', 'LINK');

-- CreateTable
CREATE TABLE "ExerciseMedia" (
    "id" UUID NOT NULL,
    "exerciseId" UUID NOT NULL,
    "purpose" "MediaPurpose" NOT NULL,
    "position" INTEGER NOT NULL,
    "format" "MediaFormat" NOT NULL,
    "url" TEXT NOT NULL,
    "posterUrl" TEXT,
    "source" TEXT NOT NULL,
    "credit" TEXT,
    "creditUrl" TEXT,
    "note" TEXT,

    CONSTRAINT "ExerciseMedia_pkey" PRIMARY KEY ("id"),
    -- These addresses reach links and players, so allow only https and files of the app.
    CONSTRAINT "ExerciseMedia_safe_urls" CHECK (
        "url" ~ '^(https://|/[^/\\])'
        AND ("posterUrl" IS NULL OR "posterUrl" ~ '^(https://|/[^/\\])')
        AND ("creditUrl" IS NULL OR "creditUrl" ~ '^(https://|/[^/\\])')
    )
);

-- CreateIndex
CREATE UNIQUE INDEX "ExerciseMedia_exerciseId_purpose_position_key" ON "ExerciseMedia"("exerciseId", "purpose", "position");

-- AddForeignKey
ALTER TABLE "ExerciseMedia" ADD CONSTRAINT "ExerciseMedia_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "Exercise"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Keep the saved links before removing their column.
INSERT INTO "ExerciseMedia" ("id", "exerciseId", "purpose", "position", "format", "url", "source")
SELECT gen_random_uuid(), "id", 'GUIDE', 1, 'LINK', "muscleWikiUrl", 'MuscleWiki'
FROM "Exercise" WHERE "muscleWikiUrl" IS NOT NULL;

-- mediaUrl and mediaType were never filled.
ALTER TABLE "Exercise" RENAME COLUMN "muscleWikiReview" TO "mediaReview";
ALTER TABLE "Exercise" DROP COLUMN "muscleWikiUrl",
DROP COLUMN "mediaUrl",
DROP COLUMN "mediaType";

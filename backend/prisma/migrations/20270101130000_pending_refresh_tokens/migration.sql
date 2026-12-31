-- Replacements the phone has not used yet. A lost reply must not end the session.
ALTER TABLE "RefreshToken" ADD COLUMN "pendingHashes" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
CREATE INDEX "RefreshToken_pendingHashes_idx" ON "RefreshToken" USING GIN ("pendingHashes");

-- A labelled bed is held once per session, not once ever: a boarder promoted into the new session
-- keeps last year's bed while last year's booking stays on record.

-- AlterTable
ALTER TABLE "bed_allocations" ADD COLUMN "session_id" UUID;

UPDATE "bed_allocations" AS b
SET "session_id" = e."session_id"
FROM "enrollments" AS e
WHERE e."id" = b."enrollment_id";

ALTER TABLE "bed_allocations" ALTER COLUMN "session_id" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "bed_allocations" ADD CONSTRAINT "bed_allocations_school_id_session_id_fkey" FOREIGN KEY ("school_id", "session_id") REFERENCES "academic_sessions"("school_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- One student per labelled bed in a session.
DROP INDEX "bed_allocations_room_bed_key";
CREATE UNIQUE INDEX "bed_allocations_room_bed_key" ON "bed_allocations"("session_id", "room_id", "bed") WHERE "bed" IS NOT NULL;

-- Promotion into a class at another campus (Primary 6 at a nursery/primary campus → JSS 1 at the
-- secondary campus) records the campus; hostel rooms can be kept for some classes.

-- AlterTable
ALTER TABLE "promotion_decisions" ADD COLUMN "next_branch_id" UUID;

-- AddForeignKey
ALTER TABLE "promotion_decisions" ADD CONSTRAINT "promotion_decisions_school_id_next_branch_id_fkey" FOREIGN KEY ("school_id", "next_branch_id") REFERENCES "branches"("school_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "hostel_rooms" ADD COLUMN "level_ids" UUID[] DEFAULT ARRAY[]::UUID[];

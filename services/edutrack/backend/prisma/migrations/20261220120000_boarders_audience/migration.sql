-- Announcements to boarders and their parents, at every hostel or chosen ones.
-- AlterEnum
ALTER TYPE "audience_kind" ADD VALUE 'BOARDERS';

-- AlterTable
ALTER TABLE "announcements" ADD COLUMN     "audience_hostel_ids" UUID[] DEFAULT ARRAY[]::UUID[];

-- Student fields: extra things a school records about each student (picked from EduTrack's
-- ready-made fields or created by the school), captured at admission and in the import.
-- CreateEnum
CREATE TYPE "student_field_kind" AS ENUM ('TEXT', 'NUMBER', 'DATE', 'CHOICE');

-- AlterTable
ALTER TABLE "students" ADD COLUMN "extra_fields" JSONB NOT NULL DEFAULT '{}';

-- CreateTable
CREATE TABLE "student_fields" (
    "id" UUID NOT NULL,
    "school_id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "kind" "student_field_kind" NOT NULL,
    "options" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "required" BOOLEAN NOT NULL DEFAULT false,
    "built_in" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "student_fields_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "student_fields_school_id_id_key" ON "student_fields"("school_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "student_fields_school_id_key_key" ON "student_fields"("school_id", "key");

-- AddForeignKey
ALTER TABLE "student_fields" ADD CONSTRAINT "student_fields_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

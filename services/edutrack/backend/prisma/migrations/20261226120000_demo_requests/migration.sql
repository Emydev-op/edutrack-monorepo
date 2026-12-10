-- Demo requests from the marketing website's "Book a demo" form (platform-wide, no school).
-- CreateEnum
CREATE TYPE "demo_request_status" AS ENUM ('NEW', 'CONTACTED', 'CLOSED');

-- CreateTable
CREATE TABLE "demo_requests" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "school_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "students" TEXT,
    "campuses" TEXT,
    "state" TEXT,
    "sections" TEXT,
    "message" TEXT,
    "founding_school" BOOLEAN NOT NULL DEFAULT false,
    "status" "demo_request_status" NOT NULL DEFAULT 'NEW',
    "ip" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "demo_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "demo_requests_status_created_at_idx" ON "demo_requests"("status", "created_at");

-- CreateIndex
CREATE INDEX "demo_requests_created_at_idx" ON "demo_requests"("created_at");


-- CreateEnum
CREATE TYPE "VideoStatus" AS ENUM ('INITIATED', 'PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');

-- CreateTable
CREATE TABLE "VideoJob" (
    "id" TEXT NOT NULL,
    "rawKey" TEXT NOT NULL,
    "processedKey" TEXT,
    "originalName" TEXT,
    "size" INTEGER,
    "mime" TEXT,
    "status" "VideoStatus" NOT NULL DEFAULT 'INITIATED',
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VideoJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VideoJob_rawKey_key" ON "VideoJob"("rawKey");

-- CreateIndex
CREATE INDEX "VideoJob_status_idx" ON "VideoJob"("status");

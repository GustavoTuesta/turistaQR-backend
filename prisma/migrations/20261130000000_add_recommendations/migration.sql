-- CreateTable
CREATE TABLE "recommendations" (
    "id" UUID NOT NULL,
    "destinationId" UUID,
    "authorName" VARCHAR(100) NOT NULL,
    "placeName" VARCHAR(150) NOT NULL,
    "message" TEXT NOT NULL,
    "imageUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" VARCHAR(20) NOT NULL DEFAULT 'APPROVED',
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "recommendations_destinationId_idx" ON "recommendations"("destinationId");

-- CreateIndex
CREATE INDEX "recommendations_createdAt_idx" ON "recommendations"("createdAt" DESC);

-- AddForeignKey
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

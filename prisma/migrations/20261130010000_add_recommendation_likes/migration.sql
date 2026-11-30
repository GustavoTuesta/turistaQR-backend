-- AlterTable
ALTER TABLE "recommendations" ADD COLUMN "likesCount" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "recommendation_interactions" (
    "id" UUID NOT NULL,
    "recommendationId" UUID NOT NULL,
    "interactionType" VARCHAR(20) NOT NULL DEFAULT 'LIKE',
    "userIdentifier" VARCHAR(100) NOT NULL DEFAULT 'anonymous',
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recommendation_interactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "recommendation_interactions_recommendationId_userIdentifier_interactionType_key" ON "recommendation_interactions"("recommendationId", "userIdentifier", "interactionType");

-- AddForeignKey
ALTER TABLE "recommendation_interactions" ADD CONSTRAINT "recommendation_interactions_recommendationId_fkey" FOREIGN KEY ("recommendationId") REFERENCES "recommendations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable
CREATE TABLE "admin_users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "role" VARCHAR(30) NOT NULL DEFAULT 'ADMIN',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dashboard_sections" (
    "id" UUID NOT NULL,
    "destinationId" UUID NOT NULL,
    "sectionKey" VARCHAR(50) NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "href" VARCHAR(120) NOT NULL,
    "variant" VARCHAR(20) NOT NULL DEFAULT 'photo',
    "imageUrl" TEXT,
    "imageAlt" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "dashboard_sections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- CreateIndex
CREATE INDEX "dashboard_sections_destinationId_sortOrder_idx" ON "dashboard_sections"("destinationId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "dashboard_sections_destinationId_sectionKey_key" ON "dashboard_sections"("destinationId", "sectionKey");

-- AddForeignKey
ALTER TABLE "dashboard_sections" ADD CONSTRAINT "dashboard_sections_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "destinations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

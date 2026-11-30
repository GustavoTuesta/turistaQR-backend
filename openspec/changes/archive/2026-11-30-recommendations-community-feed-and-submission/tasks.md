# Tasks: Community Recommendations Feed and Submission

## 1. Review Workload Forecast

| Work Unit | Scope / Components | Est. Lines | Review Complexity | Risk Level |
|---|---|---|---|---|
| **Unit 1** | Schema & Database Persistence (`prisma/schema.prisma`, migration, `prisma/seed.ts`) | ~90 lines | Low | Low |
| **Unit 2** | Storage & S3 Upload Integration (`package.json`, `s3-upload.ts`, upload route) | ~110 lines | Medium | Medium |
| **Unit 3** | Recommendations Module (`schemas/`, `services/`, `controllers/`, `routes.ts`) | ~170 lines | Medium | Medium |
| **Unit 4** | Testing & Verification (`tests/unit/`, `tests/integration/`, build & test run) | ~150 lines | Low | Low |

Decision needed before apply: No
Chained PRs recommended: No
Chain strategy: size-exception
400-line budget risk: Medium

---

## 2. Work Units Breakdown

- **Unit 1: Schema & Database Persistence**: Extend Prisma schema with `Recommendation` model, generate migration, and seed initial community recommendations.
- **Unit 2: Storage & S3 Upload Integration**: Install AWS S3 SDK and Multer, implement upload utility streaming to S3 bucket `turistaqr-assets-574317420991`, and expose `POST /upload`.
- **Unit 3: Recommendations Module Implementation**: Author Zod schemas, implement service queries/persistence, create HTTP controllers, and mount router under `/api/v1/recommendations`.
- **Unit 4: Testing & Verification**: Execute unit tests, integration tests, seeder run, TypeScript build, and Vitest suite verification.

---

## 3. Implementation Tasks

### Work Unit 1: Schema & Database Persistence
- [x] 1.1 Update `prisma/schema.prisma` adding `Recommendation` model (`id` UUID, `destinationId` UUID nullable, `authorName`, `placeName`, `message`, `imageUrls`, `status`, `createdAt`, `updatedAt`, indexes on `destinationId` and `createdAt DESC`) and add `recommendations Recommendation[]` relation on `Destination`.
- [x] 1.2 Generate and execute Prisma migration adding `recommendations` table with foreign key constraint and cascade delete.
- [x] 1.3 Update `prisma/seed.ts` with 3 initial Lima recommendations (Barranco, Miraflores, Centro Histórico) linked to existing seeded destinations.

### Work Unit 2: Storage & S3 Upload Integration
- [x] 2.1 Install dependencies: `multer` and `@aws-sdk/client-s3` in production dependencies, `@types/multer` in devDependencies.
- [x] 2.2 **RED Test**: Write failing test in `tests/unit/modules/recommendations.test.ts` verifying `POST /api/v1/recommendations/upload` rejects unsupported MIME types (non JPEG/PNG/WebP), rejects files exceeding 5MB, and returns structured 500 on S3 upload failures (*Arbitrary File Upload, DoS & Storage Failure Mitigation*).
- [x] 2.3 **Production**: Implement S3 upload utility in `src/shared/utils/s3-upload.ts` using `@aws-sdk/client-s3` (`PutObjectCommand`) to bucket `turistaqr-assets-574317420991` under `recommendations/` prefix.
- [x] 2.4 **Production**: Implement Multer memory upload middleware and controller handler for `POST /api/v1/recommendations/upload`.

### Work Unit 3: Recommendations Module Implementation
- [x] 3.1 **RED Test**: Write failing test in `tests/unit/modules/recommendations.test.ts` verifying `POST /api/v1/recommendations` rejects payloads with empty `authorName`, `placeName`, messages `< 10` or `> 1000` chars, or invalid image URLs (*Spam & Input Validation Mitigation*).
- [x] 3.2 **RED Test**: Write failing test verifying `POST /api/v1/recommendations` with non-existent `destinationId` returns HTTP 404 (*Referential Integrity Mitigation*).
- [x] 3.3 **RED Test**: Write failing test verifying `GET /api/v1/recommendations` rejects invalid pagination query parameters (`page < 1`, `limit > 50`) with HTTP 400 (*DoS Query Flooding Mitigation*).
- [x] 3.4 **Production**: Implement Zod validation schemas in `src/modules/recommendations/schemas/recommendation.schema.ts` (`createRecommendationSchema`, `queryRecommendationsSchema`).
- [x] 3.5 **Production**: Implement `RecommendationService` in `src/modules/recommendations/services/recommendation.service.ts` (`create` with destination verification, `findAll` with destination filter, text search, and pagination).
- [x] 3.6 **Production**: Implement `RecommendationController` in `src/modules/recommendations/controllers/recommendation.controller.ts` for create and list endpoints.
- [x] 3.7 **Production**: Implement `src/modules/recommendations/routes.ts` wiring validation middleware and handlers, and mount router at `/recommendations` in `src/routes.ts`.

### Work Unit 4: Testing & Verification
- [x] 4.1 Author integration tests in `tests/integration/recommendations.test.ts` validating upload, submission, pagination feed, destination filtering, and search.
- [x] 4.2 Execute seed script `npm run prisma db seed` (or `tsx prisma/seed.ts`) verifying idempotent data insertion.
- [x] 4.3 Execute TypeScript type-check and build via `npm run build` ensuring zero compilation errors.
- [x] 4.4 Run complete test suite with `npm test` verifying 100% pass across all unit, integration, and security tests.

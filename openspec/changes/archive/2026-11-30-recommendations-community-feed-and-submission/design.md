# Design: Community Recommendations Feed and Submission

## Architectural Decisions

| Decision | Choice | Alternatives Considered | Rationale |
|---|---|---|---|
| **Module Topology** | `src/modules/recommendations/` module | Merging into `reviews`; shared router | Preserves TuristaQR modular monolith boundaries and domain isolation. |
| **Media Ingestion** | In-memory `multer` streaming to S3 via `@aws-sdk/client-s3` | Presigned client S3 URLs; disk storage | Avoids client-side S3 coordination; prevents disk saturation in container instances. |
| **Storage Target** | S3 bucket `turistaqr-assets-574317420991` under `recommendations/` | Local storage; external image service | Aligns with existing asset management and `getAssetUrl` convention. |
| **Relational Model** | `destinationId` nullable FK with `onDelete: Cascade` | Strict non-null FK; unindexed slug string | Supports general tourist tips and destination filtering with cascade cleanup. |
| **Input Validation** | Zod schemas via `validateBody` and `validateQuery` | Joi; manual controller validation | Consistent with project standards; enforces boundary checks before services. |
| **Moderation State** | Status column with default `APPROVED` | Boolean `isApproved`; separate table | Allows immediate publication with straightforward future moderation transitions. |

## System Flow

1. **Upload (`POST /upload`)**: Multer parses buffer in memory -> validates format (<=5MB) -> S3 helper issues `PutObjectCommand` -> returns S3 URL.
2. **Submission (`POST /`)**: `validateBody` checks payload -> service verifies `destinationId` -> Prisma creates record -> returns HTTP 201.
3. **Feed (`GET /`)**: `validateQuery` checks params -> service runs paginated query (`createdAt DESC`) -> returns HTTP 200 envelope.

## Data Model & Migrations

Add `Recommendation` model to `prisma/schema.prisma` with relation to `Destination`:

```prisma
model Recommendation {
  id            String       @id @default(uuid()) @db.Uuid
  destinationId String?      @db.Uuid
  authorName    String       @db.VarChar(100)
  placeName     String       @db.VarChar(150)
  message       String       @db.Text
  imageUrls     String[]     @default([])
  status        String       @default("APPROVED") @db.VarChar(20)
  createdAt     DateTime     @default(now()) @db.Timestamptz(6)
  updatedAt     DateTime     @updatedAt @db.Timestamptz(6)

  destination   Destination? @relation(fields: [destinationId], references: [id], onDelete: Cascade)

  @@index([destinationId])
  @@index([createdAt(sort: Desc)])
  @@map("recommendations")
}
```

Add reverse relation `recommendations Recommendation[]` to `Destination`.

## REST API Contracts & Validation

### 1. Upload Media (`POST /api/v1/recommendations/upload`)
- **Content-Type**: `multipart/form-data` (field `file` or `files`, max 3 files, <=5MB each).
- **Validation**: MIME type in `image/jpeg`, `image/png`, `image/webp`.
- **Response (201)**: `{ "success": true, "data": { "url": "https://turistaqr-assets-574317420991.s3.us-east-1.amazonaws.com/recommendations/{uuid}.webp" } }`.
- **Errors**: `400` on invalid MIME or file size > 5MB.

### 2. Submit Recommendation (`POST /api/v1/recommendations`)
- **Payload Schema**:
  - `authorName`: string (1-100 chars).
  - `placeName`: string (1-150 chars).
  - `message`: string (10-1000 chars).
  - `destinationId`: optional valid UUID; verified in DB if provided.
  - `imageUrls`: optional array of valid URL strings (max 3).
- **Response (201)**: `{ "success": true, "data": { "id": "...", "authorName": "...", "status": "APPROVED", ... } }`.
- **Errors**: `400 VALIDATION_ERROR`, `404 NOT_FOUND` (destination does not exist).

### 3. Recommendations Feed (`GET /api/v1/recommendations`)
- **Query Params**: `page` (int >= 1, default 1), `limit` (int 1-50, default 10), `destination` (UUID, optional), `search` (optional string).
- **Response (200)**: `{ "success": true, "data": [...], "pagination": { "page": 1, "limit": 10, "total": 24, "totalPages": 3 } }`.

## Seeder Specification

Add 3 initial Lima recommendations to `prisma/seed.ts`:
- **Barranco**: Mariana P., "Puente de los Suspiros", sunset and coastal walk tips, images: `["recommendations/barranco-bridge.jpg"]`.
- **Miraflores**: Carlos G., "Mercado San Ramón", gastronomic food market tips, images: `["recommendations/miraflores-market.jpg"]`.
- **Centro Histórico**: Lucia R., "Basílica y Convento de San Francisco", catacombs and colonial architecture tips, images: `["recommendations/san-francisco-catacombs.jpg"]`.

## File Changes

| File | Action | Purpose |
|---|---|---|
| `package.json` | Modify | Add `multer`, `@aws-sdk/client-s3`, `@types/multer`. |
| `prisma/schema.prisma` | Modify | Add `Recommendation` model and `Destination` relation. |
| `src/shared/utils/s3-upload.ts` | Create | S3 upload helper using `@aws-sdk/client-s3`. |
| `src/modules/recommendations/schemas/recommendation.schema.ts` | Create | Zod validation schemas for request bodies and queries. |
| `src/modules/recommendations/services/recommendation.service.ts` | Create | DB queries, destination checks, and S3 upload delegation. |
| `src/modules/recommendations/controllers/recommendation.controller.ts` | Create | Express handlers for upload, create, and list endpoints. |
| `src/modules/recommendations/routes.ts` | Create | Route bindings with Multer and Zod middleware. |
| `src/routes.ts` | Modify | Mount `/recommendations` router under `/api/v1`. |
| `prisma/seed.ts` | Modify | Seed 3 initial Lima recommendations. |
| `tests/unit/modules/recommendations.test.ts` | Create | Unit tests for schemas, service methods, and error cases. |
| `tests/integration/recommendations.test.ts` | Create | Integration tests for upload, create, and list endpoints. |

## Verification & Testing Strategy

- **Unit Tests**:
  - `recommendation.schema.ts`: Test length limits, UUID validation, pagination bounds.
  - `recommendation.service.ts`: Test query construction, search/destination filters, missing destination 404.
  - `s3-upload.ts`: Mock S3 `PutObjectCommand`, verify key prefix and error handling.
- **Integration Tests (Supertest + mock Prisma)**:
  - `POST /upload`: Test valid image (201), non-image rejection (400), >5MB rejection (400/413).
  - `POST /`: Test valid record (201), validation failure (400), missing destination (404).
  - `GET /`: Test default pagination, text search, and destination filter (200).

# Proposal: Community Recommendations Feed and Submission

## Intent
Provide a community recommendations system where tourists can submit recommendations for places, dishes, and spots by filling out a form with author name, place name, message, and image uploads, with persistence in PostgreSQL via Prisma and photo storage in Amazon S3.

## Scope
### In Scope
- PostgreSQL Prisma model `Recommendation` (`id` UUID, `destinationId` FK, `authorName`, `placeName`, `message`, `imageUrls`, `status`, `createdAt`, `updatedAt`).
- Migration script for PostgreSQL.
- S3 asset upload endpoint `POST /api/v1/recommendations/upload` and creation endpoint `POST /api/v1/recommendations`.
- Listing endpoint `GET /api/v1/recommendations` with pagination, optional destination filter, and search.
- Database seeder with at least 3 initial community recommendations.

### Out of Scope
- User authentication / JWT login (purely public submission with validation and rate limiting).
- Moderation management portal or CMS write endpoints outside public submission.

## Capabilities
### New Capabilities
- `recommendations-persistence`: PostgreSQL table and Prisma CRUD model with foreign key relation to `Destination`.
- `recommendations-api`: REST endpoints for image uploads, recommendation submissions, and paginated listing.

### Modified Capabilities
- None.

## Affected Areas
| Area | Impact | Description |
|---|---|---|
| `prisma/schema.prisma` | Modified | Add `Recommendation` model and relation to `Destination` |
| `prisma/migrations/` | New | Migration script for `recommendations` table |
| `prisma/seed.ts` | Modified | Seed 3 initial community recommendations |
| `src/modules/recommendations/` | New | Module controllers, services, routes, schemas |
| `src/routes.ts` | Modified | Mount `/api/v1/recommendations` router |
| `package.json` | Modified | Add multer and `@aws-sdk/client-s3` dependencies |

## Risks
| Risk | Severity | Mitigation |
|---|---|---|
| Unauthenticated spam submissions | Medium | Enforce strict Zod validation, text length limits, and rate limiting |
| Large or malicious file uploads | Medium | Validate MIME types, limit to 5MB, restrict to max 3 files |
| S3 upload failures or credential drift | Low | Fail gracefully with descriptive 500 error envelope and logging |

## Rollback Plan
- Run `prisma migrate reset` or revert specific migration to drop the `recommendations` table.
- Unmount `/api/v1/recommendations` from `src/routes.ts`.
- Remove `src/modules/recommendations/` directory.
- Revert additions in `package.json` and `prisma/seed.ts`.

## Success Criteria
- [ ] Prisma migration applies cleanly to PostgreSQL and registers `recommendations` table.
- [ ] `POST /api/v1/recommendations/upload` uploads image to S3 and returns accessible public URL.
- [ ] `POST /api/v1/recommendations` validates input and persists recommendation with HTTP 201.
- [ ] `GET /api/v1/recommendations` returns paginated community recommendations matching standard API envelope.
- [ ] Database seeder populates at least 3 initial recommendations linked to existing destinations.

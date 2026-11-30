# Tasks: TuristaQR Backend Modular Monolith Foundation

## 1. Review Workload Forecast

| Work Unit / PR | Scope / Components | Est. Lines Changed | Review Complexity | Risk Level |
|---|---|---|---|---|
| **Unit 1 (PR 1)** | Toolchain, shared kernel, Prisma 3NF schema, migrations, server bootstrap | ~650 lines | Medium | Medium |
| **Unit 2 (PR 2)** | 8 domain modules (controllers, services, Zod schemas, routes) | ~1,200 lines | High | High |
| **Unit 3 (PR 3)** | Seeder (`informacion-lugares-turisticos`), S3 assets, Docker multi-stage, integration tests | ~750 lines | Medium | Medium |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: feature-branch-chain
400-line budget risk: High

---

## 2. Suggested Work Units

- **Unit 1 (PR 1): Foundation, Shared Kernel, Prisma Schema & Migrations**: Toolchain, Express shell, error handling, Zod pagination, Prisma 3NF schema, and initial migration.
- **Unit 2 (PR 2): Domain Modules & REST APIs**: Destinations, Dashboard, Spots, Gastronomy, Routes, Services, QR resolution, and Reviews modules.
- **Unit 3 (PR 3): Seeder Script, Container Platform & Verification**: Data seeder with S3 asset URLs, multi-stage Dockerfile, Compose stack, and integration test suite.

---

## 3. Implementation Tasks

### Phase 1: Toolchain & Database Foundation (Unit 1)
- [x] 1.1 Configure toolchain: `package.json`, `tsconfig.json`, `.env.example`, `.gitignore`, Vitest, Supertest, TypeScript, and Express.
- [x] 1.2 RED: Write failing test in `tests/unit/shared/error-handler.test.ts` verifying 500 errors omit stack traces in API response envelopes (Information Disclosure mitigation).
- [x] 1.3 Production: Implement `src/shared/errors/app-error.ts` and `src/shared/middleware/error-handler.ts` standard envelopes.
- [x] 1.4 RED: Write failing test in `tests/unit/shared/pagination.test.ts` verifying `limit > 50`, `limit < 1`, or negative page fail with HTTP 400 (DoS / Unbounded Queries mitigation).
- [x] 1.5 Production: Implement `src/shared/middleware/validate.ts` and `src/shared/schemas/pagination.ts` pagination bounds.
- [x] 1.6 RED: Write failing test in `tests/unit/shared/prisma-safety.test.ts` verifying query parameterization resists SQL injection (SQL Injection mitigation).
- [x] 1.7 Production: Define 3NF models in `prisma/schema.prisma` (`Destination`, `Spot`, `GastronomyDish`, `Route`, `Service`, `QrCode`, `Review`), UUID PKs, explicit FKs, `DECIMAL(10,7)` coordinates, and client in `src/shared/database/prisma.ts`.
- [x] 1.8 Create initial migration `prisma/migrations/0_init/migration.sql` and verify against PostgreSQL 16.
- [x] 1.9 Implement bootstrap in `src/app.ts` and `src/server.ts` with CORS, 1MB JSON limits, shutdown hooks, and `/health` probe.

### Phase 2: Domain Modules & REST APIs (Unit 2)
- [x] 2.1 Destinations & Dashboard: Implement `src/modules/destinations/` for `GET /api/v1/destinations/:id/welcome` and `GET /api/v1/dashboard`.
- [x] 2.2 Spots: Implement `src/modules/spots/` for `GET /api/v1/spots` (category/destination filters) and `GET /api/v1/spots/:slug`.
- [x] 2.3 Gastronomy: Implement `src/modules/gastronomy/` for `GET /api/v1/gastronomy` (category filter) and `GET /api/v1/gastronomy/:slug`.
- [x] 2.4 Routes: Implement `src/modules/routes/` for `GET /api/v1/routes` (difficulty filter) and `GET /api/v1/routes/:slug` with Google Maps URLs.
- [x] 2.5 Services: Implement `src/modules/services/` for `GET /api/v1/services` (district/stars filters) and `GET /api/v1/services/:slug`.
- [x] 2.6 QR: Implement `src/modules/qr/` for `GET /api/v1/qr/:code` with counter increment and redirection payload.
- [x] 2.7 RED: Write failing test in `tests/unit/modules/reviews.test.ts` verifying ratings outside 1-5, non-integers, comments `> 500` chars, or invalid entities fail with HTTP 400 (Review Spam mitigation).
- [x] 2.8 Production: Implement `src/modules/reviews/` for `GET /api/v1/reviews` and `POST /api/v1/reviews` (HTTP 201).
- [x] 2.9 Mount all domain routers in `src/routes.ts` under `/api/v1`.

### Phase 3: Seeder & S3 Integration (Unit 3)
- [x] 3.1 Extract raw datasets from `informacion-lugares-turisticos` to typed fixtures in `prisma/data/`.
- [x] 3.2 Implement `src/shared/utils/s3-assets.ts` mapping image keys to S3 bucket `turistaqr-assets-574317420991`.
- [x] 3.3 Implement idempotent `prisma/seed.ts` upserting Lima destinations, spots, dishes, routes, services, and default QR codes.
- [x] 3.4 Execute `npx prisma db seed` verifying idempotency on consecutive runs without key collisions.

### Phase 4: Container Platform & Deployment (Unit 3)
- [x] 4.1 RED: Write security test in `tests/infra/dockerfile.test.ts` verifying `Dockerfile` configures non-root `USER node` (Container Escape mitigation).
- [x] 4.2 Production: Author multi-stage `Dockerfile` (`builder` and `runner` targets, `USER node`, production node_modules pruning).
- [x] 4.3 Author `docker-compose.yml` for `backend` (port 3001) and `db` (Postgres 16 with `pg_isready` health check).
- [x] 4.4 Author `.env.production.example` deployment template for EC2 VPS `turistaqr-vps`.

### Phase 5: Quality Gate & Full Verification (Unit 3)
- [x] 5.1 Implement integration tests in `tests/integration/api.test.ts` covering all public endpoints with Supertest.
- [x] 5.2 Execute TypeScript compilation `npm run build` and verify clean build.
- [x] 5.3 Execute `npm test` verifying 100% passing unit and integration tests.
- [x] 5.4 Execute container smoke test with `docker compose up --build -d` verifying healthy DB and `/health` response.

# Proposal: TuristaQR Backend Modular Monolith Foundation

## Intent
Establish a robust backend foundation for TuristaQR using a modular monolith architecture. Deliver high-performance, public-only REST APIs for destinations, dashboard, spots, gastronomy, routes, hotels, QR resolution, and reviews backed by PostgreSQL 16, Prisma ORM, and Docker orchestration.

## Scope
### In Scope
- Runtime: Node.js (v20+ LTS), Express, TypeScript, Zod validation.
- Database: PostgreSQL 16, Prisma ORM, 3NF schema, synthetic PKs (UUID), explicit FKs (`RESTRICT` on core, `CASCADE` on weak children), `DECIMAL(10,7)` coordinates, UTC `TIMESTAMPTZ`.
- Seed Script: Populate database with Lima attractions, dishes, circuits, and hotels from `informacion-lugares-turisticos`.
- REST APIs: Public read endpoints for all catalog domains, QR code resolution, and visitor review submissions.
- Asset Storage: Amazon S3 bucket (`turistaqr-assets-574317420991`) with CORS and public read access, synchronized with real images.
- Cloud Infrastructure: AWS EC2 VPS (`turistaqr-vps`, Ubuntu 24.04, Docker + Compose, NGINX) with dedicated Security Group (`turistaqr-sg`).
- Docker: Multi-stage Dockerfile (non-root `USER node`), `docker-compose.yml` (frontend, backend, db) with healthchecks.

### Out of Scope
- Authentication, JWT, RBAC, sessions, and user tables (deferred to future milestone).
- Administrative CMS write endpoints outside public review submissions.

## Capabilities
### New Capabilities
- `destinations-and-dashboard-api`: Public endpoints for welcome metadata (`GET /api/v1/destinations/:id/welcome`) and city highlights (`GET /api/v1/dashboard`).
- `spots-and-gastronomy-api`: Public catalog and detail endpoints (`GET /api/v1/spots`, `GET /api/v1/spots/:slug`, `GET /api/v1/gastronomy`, `GET /api/v1/gastronomy/:slug`).
- `routes-and-services-api`: Public walking circuits with Google Maps navigation intents (`GET /api/v1/routes`, `GET /api/v1/routes/:slug`) and hotels catalog (`GET /api/v1/services`, `GET /api/v1/services/:slug`).
- `qr-and-reviews-api`: Public QR code resolution (`GET /api/v1/qr/:code`) and visitor reviews (`GET/POST /api/v1/reviews`).
- `relational-db-and-seeder`: Normalized PostgreSQL schema with Prisma migrations and initial dataset seeding.
- `docker-platform`: 3-tier containerized stack with database healthchecks and non-root execution.
- `aws-cloud-vps-and-s3`: Provisioned AWS EC2 VPS host with Docker/NGINX runtime and dedicated Amazon S3 bucket for assets.

### Modified Capabilities
- None (greenfield backend initialization).

## Approach
- Modular monolith layout: `src/modules/*` (destinations, dashboard, spots, gastronomy, routes, services, qr, reviews) and `src/shared/*`.
- Strict relational 3NF modeling via Prisma migrations conforming to `rules-db-design`.
- Middleware-driven Zod input validation and standard response envelopes `{ success, data, error }`.

## Affected Areas
| Area | Impact | Notes |
|---|---|---|
| `src/modules/*` | New | Domain logic, controllers, services, schemas |
| `prisma/` | New | Schema definitions, migrations, seed script |
| `docker-compose.yml` | New | 3-tier container orchestration |
| `Dockerfile` | New | Multi-stage production build |

## Risks
| Risk | Severity | Mitigation |
|---|---|---|
| Unbounded queries | Medium | Enforce default pagination limits |
| Data inconsistency | High | DB constraints and Zod validation |
| Container startup race | Medium | Compose `service_healthy` check on DB |
| Contract drift | Medium | Exact camelCase DTO mappers matching frontend |

## Rollback Plan
- Revert schema changes via `prisma migrate reset`.
- Purge local containers and volumes via `docker compose down -v`.
- Reset git branch to previous stable commit.

## Success Criteria
- [ ] Server passes `GET /health` with HTTP 200.
- [ ] Prisma migrations apply cleanly to PostgreSQL 16.
- [ ] Public endpoints return valid JSON matching frontend Zod contracts.
- [ ] Database seeder successfully loads all attractions, dishes, routes, and hotels.
- [ ] `docker compose up -d` starts all 3 services healthy.

# Design: TuristaQR Backend Modular Monolith Foundation

## 1. Architectural Decisions

| Area | Choice | Alternatives Considered | Rationale |
|---|---|---|---|
| **Runtime** | Node.js 22 + Express + TypeScript | Fastify, NestJS | Minimal overhead, mature ecosystem, rapid team delivery. |
| **Architecture** | Modular Monolith (`src/modules/*`, `src/shared/*`) | Microservices, Layered | Domain isolation without distributed complexity; easy extraction. |
| **ORM & DB** | PostgreSQL 16 + Prisma ORM | TypeORM, Drizzle | 3NF integrity, type safety, migrations, `DECIMAL(10,7)`/`TIMESTAMPTZ`. |
| **Validation** | Zod middleware | Joi, Class-Validator | Type safety, runtime parsing, frontend contract parity. |
| **Assets** | Amazon S3 (`turistaqr-assets-574317420991`) | Local Disk, Cloudinary | Offloads VPS bandwidth, high durability, CORS HTTPS delivery. |
| **Deployment** | Multi-stage Docker (`USER node`) + Compose | AWS ECS, PM2 | Non-root security, deterministic builds, DB health checks on `turistaqr-vps`. |

---

## 2. System Architecture & Data Flow

```mermaid
flowchart TD
    Client([Frontend / Web]) -->|HTTPS| Nginx[NGINX Proxy]
    Nginx -->|Port 3001| App[Express Modular Monolith]
    
    subgraph Modular Engine
        App --> MW[Zod & Error MW]
        MW --> M1[Destinations & Dashboard]
        MW --> M2[Spots & Gastronomy]
        MW --> M3[Routes & Services]
        MW --> M4[QR & Reviews]
        M1 & M2 & M3 & M4 --> Prisma[Prisma Pool]
    end

    Prisma --> Postgres[(PostgreSQL 16 DB)]
    Client -.->|Static Assets| S3[(Amazon S3 Bucket)]
```

---

## 3. Relational Schema & Persistence Strategy (3NF)

Adheres to `rules-db-design`: synthetic UUID PKs, explicit FKs (`Restrict`/`Cascade`), `DECIMAL(10,7)` coordinates, UTC `TIMESTAMPTZ`.

| Model & Children | Foreign Keys (Action) | Core Attributes & Constraints |
|---|---|---|
| `Destination` | None | `slug` (UQ), `name`, `country`, `tagline`, `summary`, `heroImageUrl` |
| `Spot` (+ `Element`, `Recommendation`) | `destinationId` (`Restrict`), child `spotId` (`Cascade`) | `slug` (UQ), `name`, `category`, `latitude`/`longitude` (`DECIMAL(10,7)`), `schedule` |
| `GastronomyDish` (+ `Ingredient`, `Restaurant`) | `destinationId` (`Restrict`), child `dishId` (`Cascade`) | `slug` (UQ), `name`, `category`, `origin`, `shortDescription` |
| `Route` (+ `Stop`) | `destinationId` (`Restrict`), child `routeId` (`Cascade`) | `slug` (UQ), `title`, `difficulty` (Baja/Moderada/Alta), `distance`, `duration`, `googleMapsNavUrl` |
| `Service` (+ `Facility`) | `destinationId` (`Restrict`), child `serviceId` (`Cascade`) | `slug` (UQ), `name`, `district`, `stars` (1-5), `address`, `amenities` (TEXT[]) |
| `QrCode` | None | `code` (UQ), `targetType`, `targetSlug`, `redirectUri`, `scanCount` (INT) |
| `Review` | None | `targetType`, `targetSlug`, `rating` (1-5), `comment` (VARCHAR 500), `isApproved` (BOOL) |

---

## 4. Core DTO Contracts & Response Envelope

Standard API envelope:
```ts
type ApiResponse<T> = { success: true; data: T } | { success: false; error: { code: string; message: string } };
```

| Module | Endpoints | Input DTO | Output DTO |
|---|---|---|---|
| **Health** | `GET /health` | None | `{ status: "ok", timestamp: string, uptime: number }` |
| **Destinations & Dash** | `GET /api/v1/destinations/:id/welcome`<br>`GET /api/v1/dashboard` | `id?`, `destination?` | `CityDestinationSchema`<br>`DashboardData` |
| **Spots & Gastronomy** | `GET /api/v1/spots[/:slug]`<br>`GET /api/v1/gastronomy[/:slug]` | Query: filters, `page`, `limit <= 50` | `TouristSpot[]` / `TouristSpotDetail`<br>`Dish[]` / `DishDetail` |
| **Routes & Services** | `GET /api/v1/routes[/:slug]`<br>`GET /api/v1/services[/:slug]` | Query: filters, `page`, `limit <= 50` | `TouristRoute[]` / `RouteDetail`<br>`Hotel[]` / `HotelDetail` |
| **QR Resolution** | `GET /api/v1/qr/:code` | `code: string` | `{ targetType: string, targetSlug: string, redirectUri: string }` |
| **Reviews** | `GET /api/v1/reviews`<br>`POST /api/v1/reviews` | GET: `targetType`, `targetSlug`<br>POST: `rating: 1-5`, `comment <= 500` | Paginated reviews<br>Created `Review` (HTTP 201) |

---

## 5. File Mutation Plan

| Path | Action | Description |
|---|---|---|
| `package.json`, `tsconfig.json` | Create | Node 22, Express, Prisma, Zod, Vitest setup. |
| `prisma/schema.prisma`, `prisma/seed.ts` | Create | 3NF schema and idempotent seeder for `informacion-lugares-turisticos`. |
| `src/server.ts`, `src/app.ts` | Create | Express bootstrapping, CORS, JSON limits, router mounts, shutdown handlers. |
| `src/shared/{middleware,database,utils}/*` | Create | Zod validator, error handler, Prisma pool, response envelopes. |
| `src/modules/{domain}/*` | Create | Controllers, services, schemas, routes for 8 domains. |
| `Dockerfile`, `docker-compose.yml` | Create | Multi-stage image (`USER node`) and 3-tier stack with DB health check. |
| `tests/**/*.test.ts` | Create | Vitest and Supertest integration and unit test suites. |

---

## 6. Testing Strategy & Threat Matrix

### Testing Strategy
- **Unit**: Vitest for Zod schemas, data mappers, and domain logic.
- **Integration**: Supertest verifying pagination bounds (`<= 50`), 400 validations, and 404 handlers.
- **Persistence**: Test DB running Prisma migrations and verifying seeder idempotency.

### Threat Matrix
| Threat | Impact | Mitigation Strategy |
|---|---|---|
| **SQL Injection** | Critical | Prisma ORM parameterized queries. |
| **DoS / Unbounded Queries** | High | Hard pagination limits (`max 50`) enforced by Zod. |
| **Review Spam** | Medium | Strict Zod validation: integer `rating` (1-5), `comment` (<= 500 chars), foreign entity check. |
| **Container Escape** | High | Multi-stage Docker execution using non-root `USER node`. |
| **Information Disclosure** | Low | Sanitized error envelopes without stack traces in production. |

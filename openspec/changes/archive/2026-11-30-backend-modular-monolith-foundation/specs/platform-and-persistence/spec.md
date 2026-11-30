# Specification: Platform and Persistence

## Purpose
Specifies platform health monitoring, standard response envelopes, relational persistence integrity, reference dataset seeding, and containerized operational isolation.

## Requirements

### Requirement REQ-PLAT-001: Health Inspection
The system MUST provide a public health inspection endpoint (`GET /health`) reporting operational status. The system MUST return HTTP 200 when operational, or HTTP 503 when core persistence is unreachable.

#### Scenario: Health check passes when database is reachable
- **Given** the service and database are operational
- **When** a client sends a GET request to "/health"
- **Then** the system MUST return HTTP status 200 with status "ok"

#### Scenario: Health check fails when database is unreachable
- **Given** database connectivity is lost
- **When** a client sends a GET request to "/health"
- **Then** the system MUST return HTTP status 503 with degraded status

---

### Requirement REQ-PLAT-002: Standard API Response Envelope
The system MUST format all API responses using a standard JSON envelope with a boolean "success" indicator, "data" payload on success, or an "error" object on failure. The system MUST NOT expose raw stack traces in error envelopes.

#### Scenario: Successful operation returns standard envelope
- **Given** an operational endpoint receives a valid request
- **When** the operation finishes successfully
- **Then** the response MUST return "success": true and the "data" payload

#### Scenario: Internal error returns sanitized error envelope
- **Given** an internal failure occurs during request processing
- **When** the system generates the error response
- **Then** the system MUST return HTTP status 500 with "success": false and sanitized error details

---

### Requirement REQ-PERS-001: Data Integrity and Coordinate Bounds
The system MUST enforce relational referential integrity. Coordinate fields MUST fall within geographic boundaries: latitude between -90.0 and 90.0, longitude between -180.0 and 180.0. All persisted timestamps MUST be recorded in UTC.

#### Scenario: Persist entity with valid coordinates
- **Given** a tourist spot with latitude -12.0463 and longitude -77.0427
- **When** the record is persisted
- **Then** coordinates MUST be stored accurately and creation timestamp MUST be UTC

#### Scenario: Reject entity with out-of-bounds coordinates
- **Given** a record with latitude 95.0
- **When** the system validates coordinate boundaries
- **Then** the system MUST reject the record with a validation error

---

### Requirement REQ-PERS-002: Reference Dataset Seeding
The system MUST provide an idempotent data initialization process loading reference attractions, dishes, circuits, and hotels. Successive executions MUST NOT create duplicates.

#### Scenario: Seed reference dataset on empty store
- **Given** an empty, migrated database schema
- **When** the seeding process executes
- **Then** all reference records MUST be populated

#### Scenario: Idempotent re-execution of seeding
- **Given** the reference dataset has already been seeded
- **When** the seeding process executes again
- **Then** the system MUST succeed without creating duplicate entries

---

### Requirement REQ-CONT-001: Container Isolation and Sequencing
System processes MUST execute under non-root credentials. Container orchestration MUST ensure the database is healthy before the API backend accepts traffic.

#### Scenario: API startup awaits database health
- **Given** the database container is initializing
- **When** the stack starts up
- **Then** the API container MUST await database health before accepting requests

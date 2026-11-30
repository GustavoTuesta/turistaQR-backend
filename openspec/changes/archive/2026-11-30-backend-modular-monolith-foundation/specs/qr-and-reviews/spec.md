# Specification: QR and Reviews

## Purpose
Provides public endpoints for resolving physical QR codes to digital tourist entities and managing visitor reviews.

## Requirements

### Requirement REQ-QR-001: Dynamic QR Resolution
The system MUST resolve an alphanumeric QR code to its target entity (spot, route, or service). The payload SHALL include target type, identifier, slug, redirect URI, and plaque metadata. The system MUST return HTTP 404 when the QR code does not exist or is inactive.

#### Scenario: Resolve valid QR code
- **Given** an active QR code "QR-LIMA-001" mapped to spot "catedral-de-lima"
- **When** a client requests resolution for "QR-LIMA-001"
- **Then** the system MUST return HTTP status 200 with target slug "catedral-de-lima" and redirect URI

#### Scenario: Resolve invalid QR code
- **Given** no active QR code "QR-INVALID-999" exists
- **When** a client requests resolution for "QR-INVALID-999"
- **Then** the system MUST return HTTP status 404 with a not-found error code

---

### Requirement REQ-QR-002: Scan Telemetry
The system SHOULD record an anonymized scan event when a valid QR code is resolved. The system MUST NOT record or store any personally identifiable information.

#### Scenario: Increment scan counter on resolution
- **Given** QR code "QR-LIMA-001" has a scan count of 42
- **When** a client resolves "QR-LIMA-001"
- **Then** the system MUST increment the scan count to 43 without storing visitor identifiers

---

### Requirement REQ-REV-001: Reviews Retrieval and Aggregation
The system MUST provide paginated approved reviews for an entity. The response SHALL include average score and total review count.

#### Scenario: Retrieve reviews and aggregate metrics
- **Given** spot "huaca-pucllana" has 10 reviews with average rating 4.6
- **When** a client requests reviews for spot "huaca-pucllana"
- **Then** the system MUST return HTTP status 200 with total count 10 and average score 4.6

#### Scenario: Retrieve reviews for entity with zero feedback
- **Given** route "circuito-nocturno" has zero reviews
- **When** a client requests reviews for route "circuito-nocturno"
- **Then** the system MUST return HTTP status 200 with count 0 and an empty list

---

### Requirement REQ-REV-002: Review Submission and Validation
The system MUST allow visitors to submit reviews. The rating MUST be an integer between 1 and 5 inclusive, and comments MUST NOT exceed 500 characters. Target entity existence MUST be verified before persisting.

#### Scenario: Submit valid visitor review
- **Given** spot "catedral-de-lima" exists
- **When** a visitor submits rating 5 and comment "Excelente"
- **Then** the system MUST return HTTP status 201 with the created review

#### Scenario: Reject review with out-of-range rating
- **Given** spot "catedral-de-lima" exists
- **When** a visitor submits rating 6
- **Then** the system MUST return HTTP status 400 with a validation error

#### Scenario: Reject review for non-existent target entity
- **Given** target "ghost-spot" does not exist
- **When** a visitor submits a review targeting "ghost-spot"
- **Then** the system MUST return HTTP status 404

# Specification: Destinations and Dashboard

## Purpose
Provides public endpoints for destination discovery, welcome presentation metadata, and curated city dashboard highlights for visitors.

## Requirements

### Requirement REQ-DEST-001: Destination Welcome Presentation Metadata
The system MUST provide destination welcome metadata by destination identifier or return the default active destination when no identifier is specified. The response SHALL include destination identifier, official name, country, promotional taglines, hero banner media URLs, summary narrative, and catalog summary statistics.

#### Scenario: Retrieve welcome metadata for an existing destination
- **Given** an active destination with identifier "lima" exists with published metadata
- **When** a client sends a GET request to the destination welcome endpoint for "lima"
- **Then** the system MUST return HTTP status 200
- **And** the response payload MUST contain the destination identifier, name, country, media links, and summary statistics

#### Scenario: Request welcome metadata for a non-existent destination
- **Given** no destination with identifier "unknown-city" exists in the catalog
- **When** a client sends a GET request to the destination welcome endpoint for "unknown-city"
- **Then** the system MUST return HTTP status 404
- **And** the response payload MUST contain an error code indicating the destination was not found

---

### Requirement REQ-DASH-001: Curated City Dashboard Highlights
The system MUST aggregate and return curated city highlights for an active destination, including featured tourist spots, top gastronomic recommendations, recommended walking routes, and seasonal highlights.

#### Scenario: Retrieve dashboard highlights for active destination
- **Given** the destination "lima" has published tourist spots, gastronomy items, and routes
- **When** a client sends a GET request to the dashboard endpoint for "lima"
- **Then** the system MUST return HTTP status 200
- **And** the response payload MUST contain lists of featured spots, top gastronomy dishes, and highlighted walking routes

#### Scenario: Retrieve dashboard for destination with no published items
- **Given** a valid destination exists but contains zero published spots or routes
- **When** a client sends a GET request to the dashboard endpoint for this destination
- **Then** the system MUST return HTTP status 200
- **And** the response payload MUST return empty arrays for spots, gastronomy, and routes without throwing an error

---

### Requirement REQ-DASH-002: Bounded Response Format
The system MUST deliver all responses conforming to a standard envelope structure containing a boolean success indicator, data payload, or error description.

#### Scenario: Successful response conforms to standard envelope
- **Given** the destination service is operational and processing requests
- **When** a valid GET request is received
- **Then** the system MUST return a JSON envelope containing "success": true and the "data" payload object

#### Scenario: Invalid request parameters return standard error envelope
- **Given** an incoming request with an invalid parameter format
- **When** the system evaluates the request
- **Then** the system MUST return HTTP status 400
- **And** the JSON envelope MUST contain "success": false and an "error" object detailing the validation failure

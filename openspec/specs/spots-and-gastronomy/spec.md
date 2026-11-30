# Specification: Spots and Gastronomy

## Purpose
Provides public endpoints for browsing, searching, and viewing detailed profiles of tourist spots (attractions, landmarks) and traditional culinary dishes.

## Requirements

### Requirement REQ-SPOT-001: Tourist Spots Catalog and Filtering
The system MUST provide a paginated collection of tourist spots. The system SHALL support filtering by category, district, and text search keyword. The system MUST enforce a default limit of 20 items and a maximum limit of 50 items per page to prevent unbounded queries.

#### Scenario: Filter tourist spots by category and district
- **Given** published spots exist across various categories and districts
- **When** a client sends a GET request to the spots endpoint with category "historical" and district "cercado"
- **Then** the system MUST return HTTP status 200
- **And** the response payload MUST contain only spots matching both category "historical" and district "cercado" with pagination metadata

#### Scenario: Enforce upper bound on pagination page size
- **Given** more than 100 spots exist in the database
- **When** a client sends a GET request with a requested page size of 200
- **Then** the system MUST return HTTP status 200
- **And** the number of returned items in the response MUST NOT exceed 50

---

### Requirement REQ-SPOT-002: Tourist Spot Detail Retrieval
The system MUST return the complete profile of a tourist spot identified by its unique slug. The payload SHALL include name, slug, category, full description, geographic coordinates, operating hours, admission fees, accessibility indicators, and gallery image links.

#### Scenario: Retrieve tourist spot detail by valid slug
- **Given** a tourist spot with slug "huaca-pucllana" is published
- **When** a client sends a GET request for spot "huaca-pucllana"
- **Then** the system MUST return HTTP status 200
- **And** the response payload MUST include coordinates, full description, operating hours, and gallery image links

#### Scenario: Request tourist spot with non-existent slug
- **Given** no tourist spot with slug "missing-ruins" exists
- **When** a client sends a GET request for spot "missing-ruins"
- **Then** the system MUST return HTTP status 404
- **And** the response payload MUST contain a resource-not-found error code

---

### Requirement REQ-GAST-001: Gastronomy Catalog and Filtering
The system MUST provide a paginated catalog of traditional dishes and culinary experiences. The system SHALL support filtering by dish type and dietary preference, returning dish summaries with name, slug, category, summary, and cover image.

#### Scenario: List culinary dishes with dietary filter
- **Given** published gastronomy items exist with varying dietary characteristics
- **When** a client sends a GET request to the gastronomy endpoint with filter "seafood"
- **Then** the system MUST return HTTP status 200
- **And** each item in the response payload MUST belong to category "seafood"

#### Scenario: Query gastronomy items with non-matching filter criteria
- **Given** no dishes match the filter "arctic-fusion"
- **When** a client sends a GET request with filter "arctic-fusion"
- **Then** the system MUST return HTTP status 200
- **And** the response data array MUST be empty

---

### Requirement REQ-GAST-002: Gastronomy Detail Retrieval
The system MUST return comprehensive detail for a gastronomic dish identified by its unique slug, including historical background, key ingredients, preparation notes, and recommended tasting venues.

#### Scenario: Retrieve gastronomy dish detail by valid slug
- **Given** a dish with slug "ceviche-clasico" exists
- **When** a client sends a GET request for dish "ceviche-clasico"
- **Then** the system MUST return HTTP status 200
- **And** the response payload MUST contain the history, ingredients list, and recommended venues

#### Scenario: Request gastronomy dish with non-existent slug
- **Given** no dish with slug "unknown-dish" exists
- **When** a client sends a GET request for dish "unknown-dish"
- **Then** the system MUST return HTTP status 404
- **And** the response payload MUST contain a resource-not-found error code

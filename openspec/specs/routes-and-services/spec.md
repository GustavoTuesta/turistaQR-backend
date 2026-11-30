# Specification: Routes and Services

## Purpose
Provides public endpoints for discovering curated walking circuits with navigation waypoints and locating tourist support services such as hotels and information points.

## Requirements

### Requirement REQ-ROUT-001: Tourist Walking Routes Catalog
The system MUST provide a paginated catalog of walking circuits. The system SHALL support filtering by difficulty level and estimated duration. The response payload MUST include route title, slug, duration in minutes, distance in kilometers, difficulty level, cover image, and waypoint count.

#### Scenario: Filter walking routes by difficulty level
- **Given** walking routes exist with difficulty levels "easy", "moderate", and "challenging"
- **When** a client sends a GET request to the routes catalog with difficulty "easy"
- **Then** the system MUST return HTTP status 200
- **And** all returned routes MUST have difficulty "easy"

#### Scenario: Query routes with duration filter yielding no matches
- **Given** the maximum route duration in the catalog is 180 minutes
- **When** a client sends a GET request for routes with duration exceeding 600 minutes
- **Then** the system MUST return HTTP status 200
- **And** the data array in the response MUST be empty

---

### Requirement REQ-ROUT-002: Route Detail and Waypoint Navigation
The system MUST return the complete itinerary of a walking route identified by its unique slug. The payload SHALL include full description, ordered waypoints with geographic coordinates, stop duration estimates, and a navigation intent URI for external mapping services.

#### Scenario: Retrieve route detail with ordered navigation waypoints
- **Given** a walking circuit with slug "centro-historico-esencial" exists with 6 waypoints
- **When** a client sends a GET request for route "centro-historico-esencial"
- **Then** the system MUST return HTTP status 200
- **And** the response payload MUST contain an ordered sequence of waypoints with coordinates and navigation intent links

#### Scenario: Request route detail with non-existent slug
- **Given** no walking circuit with slug "missing-circuit" exists
- **When** a client sends a GET request for route "missing-circuit"
- **Then** the system MUST return HTTP status 404
- **And** the response payload MUST indicate that the route was not found

---

### Requirement REQ-SERV-001: Tourist Services Catalog
The system MUST provide a paginated directory of tourist services (hotels, hostels, information points, emergency assistance). The system SHALL support filtering by service category and district. The system MUST enforce default pagination limits.

#### Scenario: Filter tourist services by category
- **Given** registered services include "hotel", "hostel", and "info-point"
- **When** a client sends a GET request to the services catalog with category "hotel"
- **Then** the system MUST return HTTP status 200
- **And** all items in the response payload MUST belong to category "hotel"

#### Scenario: Enforce pagination limit on services catalog
- **Given** more than 60 services exist in the catalog
- **When** a client requests page 1 with limit 100
- **Then** the system MUST return HTTP status 200
- **And** the number of returned services MUST NOT exceed 50

---

### Requirement REQ-SERV-002: Tourist Service Detail
The system MUST return the comprehensive profile of a service identified by its unique slug, including contact details, geographic coordinates, amenity tags, operating hours, and website link.

#### Scenario: Retrieve tourist service profile by valid slug
- **Given** a service with slug "hotel-bolivar" exists
- **When** a client sends a GET request for service "hotel-bolivar"
- **Then** the system MUST return HTTP status 200
- **And** the response payload MUST contain address, coordinates, amenities, and contact info

#### Scenario: Request tourist service with non-existent slug
- **Given** no service with slug "non-existent-hotel" exists
- **When** a client sends a GET request for service "non-existent-hotel"
- **Then** the system MUST return HTTP status 404
- **And** the response payload MUST indicate that the service was not found

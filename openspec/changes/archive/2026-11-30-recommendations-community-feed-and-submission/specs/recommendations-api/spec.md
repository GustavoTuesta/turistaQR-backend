# Specification: Recommendations API

## Purpose
Exposes public REST endpoints for uploading community recommendation media, submitting tourist recommendations, and browsing recommendations with search and pagination.

## Requirements

### Requirement REQ-REC-API-001: Recommendation Media Upload
The system MUST expose a POST endpoint for uploading recommendation images. The endpoint MUST accept multipart file payloads containing valid image MIME types (JPEG, PNG, WebP) up to 5MB per file, with a maximum of 3 files per upload. The system MUST store uploaded assets in remote object storage and return accessible public URLs.

#### Scenario: Successfully upload valid image file
- **Given** an image file "vista.jpg" of type "image/jpeg" with size 2MB
- **When** a client uploads the file to the media upload endpoint
- **Then** the system MUST respond with HTTP status 201 or 200 containing the public media URL

#### Scenario: Reject upload with unsupported file type
- **Given** a document file "guide.pdf" of type "application/pdf"
- **When** a client uploads the file to the media upload endpoint
- **Then** the system MUST reject the request with HTTP status 400 and an invalid media type error

#### Scenario: Reject upload exceeding size limit
- **Given** an image file "giant.png" exceeding 5MB
- **When** a client uploads the file to the media upload endpoint
- **Then** the system MUST reject the request with HTTP status 400 or 413 indicating file size exceeded

---

### Requirement REQ-REC-API-002: Recommendation Submission
The system MUST provide an unauthenticated POST endpoint to submit a recommendation. The request payload MUST include author name (1 to 100 characters), place name (1 to 150 characters), message (10 to 1000 characters), destination identifier, and an optional list of up to 3 image URLs. The system MUST verify destination existence before persisting.

#### Scenario: Successfully submit recommendation
- **Given** an existing destination with identifier "dest-uuid-001"
- **When** a client submits a valid payload with author "Lucia Ramos", place "Plaza de Armas", message "Un lugar magico e historico", destination "dest-uuid-001", and 1 image URL
- **Then** the system MUST return HTTP status 201 with the created recommendation entity

#### Scenario: Reject submission with invalid fields
- **Given** an existing destination identifier
- **When** a client submits a payload with a message shorter than 10 characters or missing place name
- **Then** the system MUST return HTTP status 400 with field validation details

#### Scenario: Reject submission for non-existent destination
- **Given** a destination identifier "dest-ghost-999" that does not exist
- **When** a client submits a recommendation targeting "dest-ghost-999"
- **Then** the system MUST return HTTP status 404 with a destination-not-found error

---

### Requirement REQ-REC-API-003: Paginated Recommendations Listing
The system MUST provide a GET endpoint to retrieve community recommendations. The endpoint MUST support optional query parameters: destination identifier, search keyword (matching author or place name), page number (minimum 1, default 1), and page limit (1 to 50, default 10). The response MUST follow the standard API envelope with a paginated data array and pagination metadata.

#### Scenario: Retrieve paginated recommendations feed
- **Given** 25 recommendations exist in the system
- **When** a client requests recommendations with page 1 and limit 10
- **Then** the system MUST return HTTP status 200 with 10 records, total 25, page 1, and totalPages 3

#### Scenario: Filter recommendations by destination and search term
- **Given** recommendations exist across multiple destinations
- **When** a client requests recommendations filtered by destination identifier and search keyword "mirador"
- **Then** the system MUST return HTTP status 200 with only matching recommendations for that destination

#### Scenario: Reject invalid query pagination parameters
- **When** a client requests recommendations with negative page number or limit exceeding 50
- **Then** the system MUST return HTTP status 400 with query validation errors

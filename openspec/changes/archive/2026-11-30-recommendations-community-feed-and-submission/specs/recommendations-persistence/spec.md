# Specification: Recommendations Persistence

## Purpose
Defines the persistence contracts, relational integrity rules, and query semantics for storing and retrieving tourist community recommendations.

## Requirements

### Requirement REQ-REC-DATA-001: Recommendation Record Persistence
The system MUST persist community recommendation records containing an author name, place name, message, destination reference, image collection, status, and automated timestamps. All text fields and destination references MUST NOT be null or empty.

#### Scenario: Successfully persist valid recommendation
- **Given** an existing destination with a valid identifier
- **When** a persistence request is executed with author "Carlos M.", place "Mirador de Yanahuara", message "Hermosa vista al Misti", destination identifier, and two image URLs
- **Then** the record MUST be saved with an assigned identifier, status "APPROVED", and creation timestamp

#### Scenario: Reject persistence with missing required fields
- **Given** a valid destination identifier
- **When** a persistence request is executed with an empty author name or empty message
- **Then** the persistence operation MUST fail and reject the write operation

---

### Requirement REQ-REC-DATA-002: Relational Integrity with Destination
The system MUST enforce relational integrity between a recommendation and its target destination. A recommendation MUST reference an existing destination. If the target destination does not exist, persistence MUST fail.

#### Scenario: Prevent orphaned recommendation
- **Given** a non-existent destination identifier
- **When** a persistence request attempts to link a recommendation to that destination
- **Then** the system MUST reject the operation with a relational integrity violation

#### Scenario: Enforce cascade deletion with destination
- **Given** a destination associated with multiple recommendations
- **When** the destination is deleted from the system
- **Then** all linked recommendations MUST be removed in accordance with relational integrity policies

---

### Requirement REQ-REC-DATA-003: Querying and Pagination
The system MUST provide querying capabilities for recommendations ordered chronologically descending (newest first). The query interface MUST support pagination with offset/limit parameters and optional filtering by destination identifier and text search.

#### Scenario: Query paginated recommendations for a destination
- **Given** 15 stored recommendations linked to destination "dest-arequipa"
- **When** a query requests page 1 with a limit of 10 for destination "dest-arequipa"
- **Then** the query MUST return the 10 newest recommendations and a total count of 15

#### Scenario: Query with non-matching destination filter
- **Given** existing recommendations for destination "dest-arequipa"
- **When** a query filters by a different destination identifier with no recommendations
- **Then** the query MUST return an empty collection with a total count of 0

---

### Requirement REQ-REC-DATA-004: Storage Resilience and Transactional Consistency
The persistence layer MUST guarantee transactional integrity. If a storage or connection failure occurs during write or read operations, the system MUST propagate a structured persistence error without corrupting or leaving partial state.

#### Scenario: Storage failure during write
- **Given** the persistence datastore becomes unreachable or rejects writes
- **When** a recommendation creation operation is initiated
- **Then** the persistence operation MUST abort and raise a storage failure exception without partial commits

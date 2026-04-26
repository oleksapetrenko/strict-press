# Feature Design Document

**Purpose**: This document is the implementation blueprint. Task 2 (IMPLEMENT) must strictly follow it. Do not deviate during implementation.

**Checkboxes**: Mark `- [x]` when the item is addressed during design. All required items must be checked before proceeding to Task 2.

---

## 1. Scope

### 1.1 In Scope
- [ ] List all feature capabilities, endpoints, and behaviors from requirements text
- [ ] List required entities, services, and API operations
- [ ] Each item must be explicitly described in requirements or API specification

### 1.2 Out of Scope
- [ ] List elements from specs NOT in requirements — do not implement these
- [ ] Note any assumptions or future enhancements excluded

---

## 2. API Contract

### 2.1 Endpoints

| Method | Path | Request Body | Response Body | Status Codes | Auth |
|--------|------|-------------|--------------|-------------|------|
| GET | `/api/v1/resource` | — | `ResourceResponse` | 200, 404 | `@PreAuthorize("hasRole('USER')")` |
| POST | `/api/v1/resource` | `CreateResourceRequest` | `ResourceResponse` | 201, 400, 409 | `@PreAuthorize("hasRole('ADMIN')")` |

- [ ] Define all endpoints with HTTP method and path
- [ ] Define request model for each endpoint (path variables, query params, request body DTO)
- [ ] Define response model (response DTO) and all status codes per endpoint
- [ ] Define error cases per endpoint (400/401/403/404/409/422/500)
- [ ] Define auth requirements per endpoint (`@PreAuthorize` roles/permissions)
- [ ] Specify pagination pattern for list endpoints (`Pageable`)

### 2.2 DTOs (Java Records)

- [ ] List all request DTOs with Jakarta Bean Validation constraints
- [ ] List all response DTOs
- [ ] DTOs must be Java records — never expose JPA entities directly

### 2.3 Error Response Strategy

- [ ] **Greenfield API**: RFC 9457 Problem Details (`spring.mvc.problemdetails.enabled=true`)
- [ ] **Existing API**: Match project's established error response format
- [ ] Define custom exception classes and their HTTP status mappings

---

## 3. Entity & Database Design

### 3.1 JPA Entities

| Entity | Table | Key Fields | Relationships |
|--------|-------|------------|---------------|
| `User` | `users` | id, email, name | `@OneToMany` → Post |

- [ ] Define all entities with `jakarta.persistence.*` annotations
- [ ] Define relationships (`@OneToMany`, `@ManyToOne`, `@ManyToMany`) with correct cascade and orphan removal
- [ ] All relationships LAZY by default
- [ ] Manual safe `equals`/`hashCode` on every entity (no Lombok `@EqualsAndHashCode`)
- [ ] Use Lombok for entities only (`@Getter`, `@Setter`, `@NoArgsConstructor`, `@AllArgsConstructor`, `@Builder`)

### 3.2 Database Migrations

| Migration | File | Changes |
|-----------|------|---------|
| V1 | `V1__create_users_table.sql` | CREATE TABLE users (...), CREATE INDEX ... |

- [ ] List all migration scripts with explicit table and column changes
- [ ] Include index creation in migrations
- [ ] Sequential version numbers or timestamps
- [ ] Before assigning version numbers, check the highest Flyway script version on the `main` branch to avoid collisions
- [ ] **Migration scripts must appear in the file modification manifest (§11)**

---

## 4. Repository Layer

- [ ] List repository interfaces with custom query methods
- [ ] Specify `@Query` for complex queries (JPQL or native)
- [ ] Specify `@EntityGraph` for fetch optimization use cases
- [ ] Use `Pageable` for list queries (JPQL does not support `LIMIT`)

---

## 5. Service Layer

- [ ] Define service layer: interface + implementation if the project uses that pattern, or concrete class if the project uses direct service classes (see rules.md)
- [ ] Define business logic responsibilities per service
- [ ] Define domain error types and when they are thrown
- [ ] Specify `@Transactional` and `@Transactional(readOnly = true)` usage
- [ ] Define mapper strategy (MapStruct or manual) for entity ↔ DTO conversion

---

## 6. Security (when security changes required)

- [ ] Auth strategy: external IdP (JWKS) vs self-issued JWT (JJWT 0.12+) vs sessions
- [ ] `@PreAuthorize` roles and permissions per endpoint
- [ ] CORS configuration changes (if applicable)
- [ ] CSRF handling (tokens for sessions, disabled for stateless JWT)

---

## 7. Error Handling

- [ ] `@RestControllerAdvice` handler placement (create new or extend existing)
- [ ] Custom exception classes with error codes and HTTP status mappings
- [ ] `MethodArgumentNotValidException` handling for validation errors
- [ ] Null-safe mapping in all `fromEntity`/`toResponse` methods

---

## 8. Logging & Observability (when applicable)

- [ ] Log levels for key operations (INFO for business events, WARN for expected errors, ERROR for unexpected)
- [ ] Correlation/request IDs via MDC
- [ ] Custom Micrometer metrics (if applicable)
- [ ] Health indicator beans (if external dependencies added)

---

## 9. Testing Strategy

- [ ] Unit tests: `@ExtendWith(MockitoExtension.class)` + `@Mock` + `@InjectMocks` for services
- [ ] Controller tests: `@WebMvcTest` + `@MockitoBean` + `MockMvc`
- [ ] Repository tests: `@DataJpaTest` + Testcontainers (if custom queries)
- [ ] Integration tests: `@SpringBootTest` + Testcontainers (if E2E flows needed)
- [ ] WireMock tests (if external API integration)
- [ ] Security tests: `@WithMockUser` for `@PreAuthorize` verification
- [ ] `TestDataFactory` with entity IDs

---

## 10. File Structure

```
src/main/java/com/example/app/
├── controller/
│   └── ResourceController.java
├── service/
│   ├── ResourceService.java
│   └── ResourceServiceImpl.java
├── repository/
│   └── ResourceRepository.java
├── model/
│   └── Resource.java
├── dto/
│   ├── CreateResourceRequest.java
│   └── ResourceResponse.java
├── exception/
│   └── ResourceNotFoundException.java
├── mapper/
│   └── ResourceMapper.java
└── config/
    └── SecurityConfig.java

src/main/resources/db/migration/
└── V1__create_resource_table.sql

src/test/java/com/example/app/
├── unit/service/
│   └── ResourceServiceTest.java
├── integration/controller/
│   └── ResourceControllerTest.java
└── support/
    └── TestDataFactory.java
```

- [ ] List exact file paths relative to project root
- [ ] Match existing project layout (PROJECT_SPEC.MD)
- [ ] Note any new directories and their purpose

---

## 11. File Modification Manifest

| Action | File Path | Reason |
|--------|-----------|--------|
| CREATE | `src/main/.../ResourceController.java` | New REST controller |
| MODIFY | `src/main/.../SecurityConfig.java` | Add endpoint authorization |

- [ ] List every file to be created, modified, or deleted
- [ ] Task 2 must not touch any file not listed here
- [ ] If a file outside the manifest needs changes during implementation, **stop and update the manifest first**

---

## 12. Dependencies & Assumptions

### Dependencies
- [ ] **External packages**: Any new package needed — list alternatives, do NOT add without user approval
- [ ] **Internal dependencies**: Existing services, repositories, DTOs to reuse

### Assumptions
- [ ] List all assumptions made during design (e.g., "Assuming UUID for entity IDs", "Assuming Flyway, not Liquibase")
- [ ] If any assumption cannot be verified from the codebase or specs, **stop and ask the user**

---

## 13. Implementation Checklist (for Task 2)

Summary of what must be built — Task 2 uses this as the source of truth:

1. [ ] Database migrations from §3.2
2. [ ] JPA entities from §3.1
3. [ ] DTOs (Java records) from §2.2
4. [ ] Repository interfaces from §4
5. [ ] Service interfaces and implementations from §5
6. [ ] Exception handling from §7
7. [ ] Controllers from §2.1
8. [ ] Security configuration from §6 (if applicable)
9. [ ] Tests from §9
10. [ ] OpenAPI annotations on controllers and DTOs (only if springdoc-openapi is a project dependency — see rules.md)
11. [ ] Javadoc for public classes, methods, and interfaces (only if the project already uses Javadoc — see rules.md)

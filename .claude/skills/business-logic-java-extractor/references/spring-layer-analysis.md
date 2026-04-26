# Spring Layer Analysis Guide

## Overview

This guide provides techniques for discovering and documenting Spring Boot application layers.

## Discovery Commands

### Find Controllers

```bash
# Find all REST controllers
rg -l "@RestController" --include="*.java"

# Find specific controller patterns
rg "@RequestMapping|@GetMapping|@PostMapping" --include="*.java" -A 2
```

### Find Services

```bash
# Find service classes
rg -l "@Service" --include="*.java"

# Find transactional methods
rg "@Transactional" --include="*.java" -A 2
```

### Find Repositories

```bash
# Find JPA repositories
rg "extends JpaRepository|extends CrudRepository|@Repository" --include="*.java"

# Find custom queries
rg "@Query" --include="*.java" -A 3
```

### Find Entities

```bash
# Find JPA entities
rg "@Entity|@Table" --include="*.java" -A 5
```

## Documentation Pattern

### Controller Layer

For each controller, document:

```markdown
#### [ControllerName]

**File**: [`ControllerName.java:LINE`](path/to/ControllerName.java#LLINE)

**Endpoints**:

| Method | Path | Handler | Request | Response |
|--------|------|---------|---------|----------|
| GET | /api/v1/resource | methodName() | QueryParams | ResponseDTO |
| POST | /api/v1/resource | createMethod() | RequestDTO | ResponseDTO |

**Validation**: @Valid on RequestDTO, @NotNull on path variables

**Security**: @PreAuthorize("hasRole('ROLE_USER')")
```

### Service Layer

For each service, document:

```markdown
#### [ServiceName]

**File**: [`ServiceName.java:LINE`](path/to/ServiceName.java#LLINE)

**Methods**:

| Method | Parameters | Return Type | Transaction | Purpose |
|--------|------------|-------------|-------------|---------|
| findById() | Long id | Optional<Entity> | @Transactional(readOnly=true) | Retrieve by ID |
| save() | RequestDTO | Entity | @Transactional | Create/update |

**Dependencies**: Autowired repositories, other services

**Business Rules**: List key validation and business logic
```

### Repository Layer

For each repository, document:

```markdown
#### [RepositoryName]

**File**: [`RepositoryName.java:LINE`](path/to/RepositoryName.java#LLINE)

**Interface**: extends JpaRepository<Entity, Long>

**Custom Query Methods**:

| Method | Query Type | Index Used | Purpose |
|--------|------------|------------|---------|
| findByName() | Derived | idx_name | Find by name |
| searchByKeyword() | @Query JPQL | idx_fts | Full-text search |
| complexQuery() | @Query native | idx_composite | Multi-field search |

**Query Examples**:
```java
@Query("SELECT e FROM Entity e WHERE e.field = :param")
List<Entity> customQuery(@Param("param") String param);
```
```

### Entity Layer

For each entity, document:

```markdown
#### [EntityName]

**File**: [`EntityName.java:LINE`](path/to/EntityName.java#LLINE)

**Table**: `table_name` (schema: `schema_name`)

**Fields**:

| Field | Column | Type | Nullable | Default | Constraints |
|-------|--------|------|----------|---------|-------------|
| id | id | Long | NO | SEQUENCE | PRIMARY KEY |
| name | name | String(100) | NO | NULL | NOT NULL, INDEX |
| status | status | Enum | NO | 'ACTIVE' | CHECK constraint |

**Relationships**:
- @ManyToOne → RelatedEntity (FK: related_id)
- @OneToMany → Collection<ChildEntity> (mappedBy: "parent")

**Indexes**:
- PRIMARY KEY (id)
- INDEX idx_name (name)
- UNIQUE INDEX uk_code (code)
```

## Layer Interaction Mapping

### Request Flow Documentation

Document the complete request flow:

## Request Flow: [Feature Name]

```mermaid
sequenceDiagram
    participant Client
    participant Controller
    participant Service
    participant Repository
    participant Database

    Client->>Controller: POST /api/v1/resource
    Controller->>Controller: Validate @Valid RequestDTO
    Controller->>Service: service.processRequest(dto)
    Service->>Service: Apply business rules
    Service->>Repository: repository.findByField(field)
    Repository->>Database: SELECT * FROM table WHERE...
    Database-->>Repository: ResultSet
    Repository-->>Service: Optional<Entity>
    Service->>Service: Transform to ResponseDTO
    Service-->>Controller: ResponseDTO
    Controller-->>Client: 200 OK + ResponseDTO
```

## Common Patterns

### Transaction Boundaries

```markdown
**Transaction Strategy**:
- Read operations: `@Transactional(readOnly = true)`
- Write operations: `@Transactional`
- Isolation level: READ_COMMITTED (default)
- Propagation: REQUIRED (default)
```

### Dependency Injection

```markdown
**Injection Pattern**: Constructor injection (preferred)

```java
@Service
@RequiredArgsConstructor
public class ServiceImpl {
    private final Repository repository;
    private final OtherService otherService;
}
```
```

### DTO Mapping

```markdown
**Mapping Strategy**: MapStruct / ModelMapper / Manual

**Request DTO → Entity**:
```java
Entity entity = mapper.toEntity(requestDTO);
```

**Entity → Response DTO**:
```java
ResponseDTO dto = mapper.toDto(entity);
```
```

## Tips

1. **Start from Controllers** — trace backwards to services, then repositories
2. **Document method signatures** — include parameters and return types
3. **Note transaction boundaries** — where @Transactional is applied
4. **Identify validation points** — @Valid, custom validators
5. **Map exception handling** — @ExceptionHandler, @ControllerAdvice
6. **Document lazy loading** — @OneToMany, @ManyToMany with fetch strategies
7. **Check for N+1 risks** — collections without JOIN FETCH or @EntityGraph

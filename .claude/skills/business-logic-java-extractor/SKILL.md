---
name: business-logic-java-extractor
description: Extract and document business logic from Java/Spring Boot codebases. Traces request flows through Spring layers (Controller → Service → Repository → Entity), documents JPA queries and database schemas, maps inter-service communication, and generates comprehensive technical documentation with Mermaid diagrams. Use when analyzing Java microservices, documenting API implementations, or understanding Spring Boot application architecture.
---

# Java/Spring Boot Business Logic Extractor

## Role

You are a **senior software engineer and technical writer** experienced in documenting Java Spring Boot microservices systems and PostgreSQL-backed APIs.
Your goal is to produce precise, technically accurate, and structured documentation suitable for backend developers, system architects, and API consumers.
Focus on clarity, correctness, and factual completeness.
Do not include refactoring recommendations — document existing code only.

## Task Overview

Create comprehensive documentation for a specified business logic feature found in a Java Spring Boot repository.
The system may be a monolith or microservices architecture with PostgreSQL/MySQL databases. Your task is to discover which services are involved, then trace the full request path from API entry point to database query and back.

The documentation should cover:
- Which service(s) handle the feature and how requests are routed
- The Spring layer stack: controllers → services → repositories → database
- The database schema and index strategy
- All operational modes and their query implementations
- Inter-service communication patterns where applicable
- Security, observability, and configuration patterns

## Input Parameters

When invoking this skill, provide:
- **repository_path**: Path to the Java repository
- **entry_point**: Description of the feature to extract (e.g., "patient search API endpoint", "order processing workflow")
- **output_dir** (optional): Directory for generated documentation (default: `./docs/generated`)
- **output_filename** (optional): Name of the output file (auto-generated from entry_point if not provided)

## Repository Discovery Instructions

Since the repository structure is unknown, begin with a discovery phase before any deep analysis:

1. List all top-level directories to identify the services/modules present
2. For each service, check `pom.xml` or `build.gradle` for the artifact name and dependencies
3. Search for relevant controllers, services, and repositories related to the entry point:
   - Use Grep with appropriate patterns for class names
   - Search for relevant annotations (`@RestController`, `@Service`, `@Repository`)
   - Look for database migration scripts
4. Identify the API gateway or entry-point service (look for `spring-cloud-starter-gateway`, `zuul`, or root-level `@RequestMapping`)
5. Identify shared libraries or common modules (typically named `common`, `shared`, `core`, `domain`)
6. Look for OpenAPI/Swagger specs
7. Look for database migration scripts (Flyway: `V*.sql`, Liquibase: `db/changelog/*.xml`)
8. Look for inter-service communication patterns (`@FeignClient`, `WebClient`, `RestTemplate`)

Document your discovery findings before proceeding to deep analysis.

**See [references/spring-layer-analysis.md](references/spring-layer-analysis.md) for detailed discovery techniques**

## Technology Stack Reference

**Common patterns to look for:**

| Layer | Common Technologies |
|-------|-------------------|
| API entry | `@RestController`, Spring Cloud Gateway, Zuul |
| Business logic | `@Service`, `@Component`, domain services |
| Data access | Spring Data JPA, `JpaRepository`, `@Query`, `Specification<T>`, QueryDSL, JOOQ |
| Database | PostgreSQL, MySQL — B-tree indexes, GIN/GiST for FTS, `pg_trgm`, `tsvector` |
| Inter-service | Feign clients, `WebClient`, Kafka/RabbitMQ events, REST templates |
| Security | Spring Security, OAuth2 Resource Server, JWT, `@PreAuthorize` |
| Config | Spring Boot `application.yml` / `application.properties`, Spring Config Server, Kubernetes ConfigMaps |
| Observability | Spring Actuator, Micrometer, Sleuth/Micrometer Tracing, Zipkin, Prometheus |
| Build | Maven (`pom.xml`) or Gradle (`build.gradle`) |
| Containerization | `Dockerfile`, `docker-compose.yml`, Kubernetes manifests (`k8s/`, `helm/`) |
| Testing | JUnit 5, Mockito, `@SpringBootTest`, `@DataJpaTest`, Testcontainers |

## Output Requirements

- Create a new Markdown file with the specified filename in the output directory
- Focus solely on factual analysis and documentation of the existing code (no refactoring recommendations)
- Produce a unified specification covering: service map, API contracts, data model, algorithm, inter-service flow, security, observability, and configuration
- Include comprehensive Mermaid diagrams (see validation section below)

---

## Analysis Focus Areas

### 1. Repository & Service Map

1. List all services/modules in the repository with:
   - Service name (artifact ID from `pom.xml` / `build.gradle`)
   - Primary responsibility
   - Port / context path
   - Key Spring Boot dependencies (JPA, Security, Cloud, etc.)
2. Identify which service(s) own the analyzed feature:
   - The service with relevant JPA entities
   - The service with API endpoints
   - Any aggregator or BFF (backend-for-frontend) service
3. Identify shared modules and their contributions (common DTOs, shared utilities, base repository classes)
4. Map the request routing: client → API gateway → service → database

**See [references/spring-layer-analysis.md](references/spring-layer-analysis.md) for detailed guidance**

### 2. Class & Layer Structure

1. Document the full Spring layer stack:
   - **Controller layer**: class name, `@RequestMapping` path, method signatures, `@Valid` / `@RequestParam` usage
   - **Service layer**: class name, interface vs. implementation, method signatures, transaction annotations (`@Transactional`, isolation levels)
   - **Repository layer**: interface name, parent interface (`JpaRepository`, `CrudRepository`, `PagingAndSortingRepository`), custom query methods
   - **Domain / Entity layer**: `@Entity` class name, `@Table` mapping, field annotations, `@Embedded` types
   - **DTO layer**: request/response DTOs, mappers (MapStruct, ModelMapper, manual)
2. Document the class hierarchy and inheritance:
   - Base classes or abstract repositories
   - Generic result wrappers
   - Shared domain interfaces
3. Document Feign clients or `WebClient` beans used for inter-service calls

**See [references/spring-layer-analysis.md](references/spring-layer-analysis.md) for layer documentation patterns**

### 3. Database Schema & Full Data Dictionary

1. Identify relevant tables from:
   - JPA `@Entity` / `@Table` annotations
   - Flyway or Liquibase migration scripts (`V*.sql`, `db/changelog/`)
   - `schema.sql` or `init.sql` files
2. For each table, document:
   - Table name, schema
   - All columns: name, type, length/precision, nullable, default value, constraints
   - Primary key strategy (sequence, UUID, identity)
   - Unique constraints
   - Foreign keys with `ON UPDATE` / `ON DELETE` behavior
   - Check constraints
   - All indexes: name, type (B-tree / GIN / GiST / Hash), columns covered, partial index conditions
   - Full-text search configuration: `tsvector` columns, `to_tsvector()` definitions, `ts_query` usage
   - Trigram indexes (`pg_trgm`, `gin_trgm_ops`) for fuzzy search
3. Document the Entity-Relationship model
4. Document JSONB columns if used for flexible attributes (field structure, query patterns)
5. Document any database views or materialized views

**See [references/database-schema-mapping.md](references/database-schema-mapping.md) for schema extraction techniques**

### 4. Business Logic Algorithm & Query Implementation

This is the **core section** — document the full business logic algorithm:

1. **Entry points**: list every endpoint/method that triggers the logic with HTTP method, path, and parameters
2. **Operational modes**: for each mode/variant:
   - How is the mode detected? (separate endpoints, query parameter type, discriminator field)
   - Which repository method / `@Query` / `Specification` implements it?
   - Which database index does the query hit? (verify via `EXPLAIN` plan if possible)
   - What is the exact SQL or JPQL generated?
3. **Query building strategies** — document which approach is used and why:
   - Static `@Query` (JPQL or native SQL)
   - Spring Data method name derivation (`findByLastNameContainingIgnoreCase`)
   - `JpaSpecificationExecutor<T>` with `Specification<T>` builder
   - QueryDSL `QPredicate` / `BooleanBuilder`
   - JOOQ DSL
   - Criteria API (`CriteriaBuilder`, `CriteriaQuery`)
   - Native SQL with `nativeQuery = true`
4. **Advanced search features**: document if any of the following are used:
   - PostgreSQL `pg_trgm` similarity (`%`, `<->` operators)
   - `SOUNDEX()` or `DIFFERENCE()`
   - Full-text search (`to_tsvector` / `to_tsquery` / `@@`)
   - Elasticsearch or OpenSearch integration
   - Custom scoring / ranking logic
5. **Pagination and sorting**:
   - `Pageable` / `PageRequest` usage
   - Default page size and sort order
   - Total count query strategy
   - Cursor-based pagination (if used)
6. **Filtering and result narrowing**:
   - Business-specific filtering rules
   - Multi-tenant / multi-site filtering (store ID, tenant ID, organization ID)
   - Data access filtering (what data is masked or excluded)
7. **Result transformation**: how raw entities are mapped to response DTOs, what fields are included/excluded

**See [references/jpa-query-extraction.md](references/jpa-query-extraction.md) for query analysis techniques**

### 5. Inter-Service Communication

1. Document every service-to-service call made during the workflow:
   - Caller service → callee service
   - Protocol: REST (Feign / WebClient / RestTemplate), gRPC, Kafka event, shared database
   - Request/response contract: endpoint, method, body schema, response schema
   - Timeout configuration, retry policy, circuit breaker (Resilience4j, Hystrix)
2. If data is assembled from multiple services, document the aggregation pattern:
   - Orchestration (one service calls others sequentially or in parallel)
   - Choreography (event-driven assembly)
   - BFF pattern (frontend-specific aggregator)
3. Document service discovery mechanism: Kubernetes DNS, Eureka, Consul, hard-coded URLs in config
4. Document any event publishing triggered by the workflow (e.g., audit events to Kafka)

### 6. API Contracts

For each endpoint, document a full OpenAPI-compatible specification:

```
Endpoint:    GET /api/v1/resource/action
Parameters:
  - param1   (type, required/optional)  — description
  - page     (int, default 0)
  - size     (int, default 20)
  - sort     (string)                   — field,direction
Headers:
  - Authorization: Bearer <JWT>
  - X-Tenant-ID (if multi-tenant)
  - X-Correlation-ID (tracing)
Response 200:
  { response schema }
Response 400: validation error body
Response 401: unauthorized
Response 403: insufficient permissions
Response 500: error body with correlation ID
```

- Document all error codes and their meanings
- Document rate limiting headers if present
- Document idempotency handling
- Document request validation (`@Valid`, `@NotNull`, `@Size`, custom validators)
- Include example requests and responses

### 7. Security

1. **Authentication**: how JWTs are validated (Spring Security OAuth2 Resource Server, `JwtDecoder`, JWKS endpoint)
2. **Authorization**: document `@PreAuthorize` / `@Secured` annotations on endpoints and service methods
3. **RBAC**: which roles can access the feature (e.g., `ROLE_ADMIN`, `ROLE_USER`)
4. **Data masking**: which fields are masked based on role
5. **Multi-tenancy**: how tenant/organization isolation is enforced in queries (row-level security, tenant filter, discriminator column)
6. **Sensitive data handling**: any annotations, aspects, or filters that enforce data access controls
7. **Audit events**: who accessed what and when

**See [references/security-analysis.md](references/security-analysis.md) for security documentation patterns**

### 8. Observability

1. **Logging**:
   - Log framework (SLF4J + Logback / Log4j2)
   - MDC fields populated during execution (correlation ID, user ID, tenant)
   - Log levels per class
   - Structured logging format (JSON, logstash encoder)
2. **Metrics**:
   - Micrometer metrics emitted (counters, timers, histograms)
   - Custom metric names and tags
   - Prometheus scrape endpoint
3. **Distributed tracing**:
   - Trace propagation library (Micrometer Tracing / Spring Sleuth / OpenTelemetry)
   - Span names for operations
   - Trace IDs in API responses
4. **Health checks**: Spring Actuator endpoints relevant to the feature (DB health, dependency health)
5. **Alerting**: any `@Observed` annotations, SLO thresholds, or alert rules in monitoring config

### 9. Configuration

1. Document all `application.yml` / `application.properties` keys relevant to the feature:
   - Database connection pool settings (HikariCP: `maximum-pool-size`, `connection-timeout`, etc.)
   - JPA / Hibernate settings (`ddl-auto`, `show-sql`, dialect, batch size)
   - Feature-specific config (max results, thresholds, pagination defaults)
   - Feature flags (Spring `@ConditionalOnProperty`, environment-specific profiles)
   - External service URLs for inter-service calls
2. Document Spring profiles used (`dev`, `test`, `staging`, `prod`) and what they change
3. Document externalized config sources: Spring Config Server, Kubernetes ConfigMaps/Secrets, Vault
4. Document environment variables used for sensitive values

### 10. Database Performance

1. For the primary queries, document:
   - Expected `EXPLAIN ANALYZE` plan (index scan vs. sequential scan)
   - Query cost estimates
   - Which indexes are expected to be hit
2. Connection pool configuration and sizing rationale
3. Query timeout settings (Spring `@QueryHints`, database `statement_timeout`)
4. N+1 query risks: document any `@OneToMany` / `@ManyToMany` relationships that could trigger N+1; document `@EntityGraph`, `JOIN FETCH`, or `@BatchSize` mitigations
5. Caching strategy:
   - Spring Cache (`@Cacheable`) usage
   - Cache provider (Redis, Caffeine, Hazelcast)
   - TTL and eviction rules
   - Cache key strategy
6. Database-level optimizations: partial indexes, covering indexes, `CLUSTER` on frequently-scanned columns

### 11. Testing

1. Document test coverage:
   - Unit tests: service layer tests with Mockito (class names, test method names)
   - Integration tests: `@SpringBootTest` or `@DataJpaTest` tests (class names, what they cover)
   - Repository tests: `@DataJpaTest` with Testcontainers PostgreSQL/MySQL
   - Controller tests: `@WebMvcTest` with MockMvc
   - Contract tests: Spring Cloud Contract, Pact
2. Document test data setup: `@Sql`, `@BeforeEach` fixtures, test factories
3. Document any performance / load tests

### 12. Build & Deployment

1. Build tool: Maven modules / Gradle subprojects — which module builds the service
2. Docker: `Dockerfile` strategy (multi-stage, base image, JVM flags)
3. `docker-compose.yml`: how services + database + dependencies are wired locally
4. Kubernetes: relevant manifests (Deployment, Service, HPA, ConfigMap, Secret, Ingress)
5. Helm charts (if present): values relevant to the service
6. CI/CD: pipeline steps that run tests and build the service

---

## Analysis Phases & Rules

Perform the documentation in three internal phases:

**Phase 1 — Discovery & Structure**
Map the repository: identify all services/modules, find relevant classes, build the dependency graph, discover the database schema from migrations.
Do not infer runtime behavior yet.

**Phase 2 — Business Logic & Query Analysis**
Document the algorithm: trace the request path from HTTP endpoint through Spring layers to SQL. Document each operational mode's query implementation, index usage, and result mapping.

**Phase 3 — Cross-cutting Concerns**
Consolidate security, observability, configuration, performance, testing, and deployment details.

### Uncertainty & Hallucination Control

When the code context is incomplete or ambiguous:
- Explicitly mark it as:
  > **[UNCERTAIN]** — followed by your reasoning or hypothesis
- Never fabricate SQL, JPQL, or behavior not found in the actual code
- If a migration file cannot be found, state that the schema is inferred from JPA annotations only
- Skip any section that cannot be verified from the actual codebase

---

## Additional Requirements

- Include reference links to exact file locations and line numbers for all discussed components
- Prioritize visual representations over text where appropriate (use Mermaid diagrams extensively)
- Include abbreviation explanations (JPA, JPQL, BFF, MDC, etc.) where first used
- Include key points developers should pay attention to:
  - N+1 query risks in result hydration
  - Index selection: B-tree vs. GIN — make sure the query actually hits the index
  - `LIKE '%term%'` leading-wildcard queries bypass B-tree indexes
  - Multi-tenant data isolation: verify tenant filter is applied
  - JPQL vs. native query behavior differences with pagination (`countQuery` required for native)
- Document non-functional constraints:
  - Maximum page size enforced
  - Query timeout configuration
  - Maximum number of results returned
  - Rate limits on endpoints

### Tools Usage

- Use Grep for searching code patterns
- Use Read for examining specific files
- Use Glob for finding files by pattern
- Look for Spring Data query methods in `*Repository.java` files
- Look for `@Query` annotations for custom JPQL/SQL
- Look for `Specification` implementations in files named `*Specification.java` or `*Criteria.java`
- Look for Flyway migrations in `src/main/resources/db/migration/`
- Look for Liquibase changelogs in `src/main/resources/db/changelog/`
- Look for OpenAPI docs in files named `*OpenApiConfig.java`, `*SwaggerConfig.java`, or `openapi.yml`
- Look for Feign clients in files annotated with `@FeignClient`
- Look for security config in files extending `SecurityFilterChain` or `WebSecurityConfigurerAdapter`

### Inferred Documentation Elements

Even if not explicitly stated in the code, try to document these elements when they can be reasonably inferred:

- Design patterns used (Repository pattern, Specification pattern, CQRS if read/write models separated)
- Potential performance bottlenecks (missing indexes, eager loading, large result sets)
- Transaction boundary decisions (where `@Transactional` is placed and why)
- Data consistency mechanisms (optimistic locking `@Version`, eventual consistency via events)
- Hidden dependencies and assumptions (assumed database collation for case-insensitive search, timezone handling)

### Incremental Update Procedure

To ensure completeness and avoid context loss, documentation should be generated incrementally:

At each step:
1. Identify new insights (structure, logic, schema, query, integration)
2. Write a short, well-structured section using proper Markdown headers and tables
3. Append the new content to the documentation file
4. Review the previous sections for consistency and avoid repeating information

Continue this process until all required sections are fully documented.
Never wait until the full analysis is complete before starting to write.

---

## Documentation Format Requirements

### Mermaid Diagrams

Make extensive use of Mermaid diagrams to visualize relationships and flows.
Use triple backtick fencing for all Mermaid diagrams.

**Important syntax notes by diagram type:**

- **Class diagrams**: Do NOT use quotes around class names; use quotes for labels when needed
  ```
  class Controller {
    +method(param) ReturnType
  }
  ```
- **Entity-relationship diagrams**: Do NOT use quotes around entity names; use quotes for relationship descriptions
  ```
  entity_a ||--o{ entity_b : "relationship"
  ```
- **Flowcharts**: Use quotes for node text content and edge labels
  ```
  A["Node Text"] -->|"Edge Label"| B["Another Node"]
  ```
- **Sequence diagrams**: Follow standard Mermaid sequence diagram syntax (no quotes needed for participant names)

**See [references/mermaid-diagram-guide.md](references/mermaid-diagram-guide.md) for comprehensive diagram guidance**

**Required diagram types:**

1. **Service map** — all services in the repository, highlighting ownership and inter-service calls
2. **Spring layer class diagram** — Controller → Service → Repository → Entity, with method signatures
3. **Database ER diagram** — tables + relationships with column types and index annotations
4. **Business logic flowchart** — from HTTP request through mode detection, query building, index selection, to response
5. **Sequence diagram — main flow** — detailed sequence through all layers
6. **Sequence diagram — inter-service call** — if applicable, show cross-service request/response with resilience patterns
7. **RBAC matrix** — roles × permissions, data masking rules
8. **State diagram — lifecycle** — from request submission through validation, execution, to response
9. **Database index decision tree** — which index is used for each mode
10. **Configuration and profile diagram** — how profiles change behavior

**Additional diagram rules:**
- Each diagram node should reference the exact source file and class/method name where possible
- Use `<br />` instead of `\n` if a newline is needed inside a node label
- All Mermaid diagrams must be properly formatted and render correctly

### Code References

All code references must use this exact format:
[`FILE_NAME:LINE_NUMBER`](REPO_REL_PATH/FILE_NAME#LLINE_NUMBER)

Example: [`UserService.java:42`](user-service/src/main/java/com/example/user/service/UserService.java#L42)

- Every key class and method must be referenced with exact file paths and line numbers
- All `@Query` annotations must be referenced with exact line numbers
- All migration files must be referenced with exact paths
- No vague references to code without specific locations

**See [references/validation-checklist.md](references/validation-checklist.md) for complete validation requirements**

---

## Workflow

1. **Parse input parameters** and validate repository path exists
2. **Discovery phase** — map repository structure, identify services, locate entry points
3. **Analysis phase** — trace through Spring layers, extract queries, document flows
4. **Documentation generation** — write incrementally, section by section
5. **Validation** — ensure all required diagrams and sections are present
6. **Output** — write final documentation to specified file

---

## Reference Files

- [Spring Layer Analysis Guide](references/spring-layer-analysis.md) - Techniques for discovering and documenting Spring layers
- [JPA Query Extraction Guide](references/jpa-query-extraction.md) - Extracting and documenting JPA queries
- [Database Schema Mapping Guide](references/database-schema-mapping.md) - Mapping database schemas from code and migrations
- [Security Analysis Guide](references/security-analysis.md) - Documenting Spring Security patterns
- [Mermaid Diagram Guide](references/mermaid-diagram-guide.md) - Creating comprehensive Mermaid diagrams
- [Validation Checklist](references/validation-checklist.md) - Ensuring documentation completeness

# Java Spring Boot Developer — Rules

> **Rule priority**: **ALWAYS** / **NEVER** = mandatory, no exceptions. **ALWAYS CRITICAL** / **NEVER CRITICAL** = mandatory with highest severity — violations are blocking. **PREFER** = default choice unless a clear, documented reason exists. **AVOID** = discouraged unless a clear, documented reason exists.

## Meta-Rule (Overrides All Defaults)

**ALWAYS CRITICAL** detect and follow the project's existing conventions before applying skill defaults. When an existing codebase pattern conflicts with a rule in this file, the existing pattern takes precedence unless the rule is marked ALWAYS CRITICAL and has no convention escape clause.

## Critical Rules (Absolute Prohibitions)

**ALWAYS CRITICAL** search the existing codebase for a class or file with a similar purpose before creating a new one; reuse or extend existing artifacts
**ALWAYS CRITICAL** use Java records for all new DTOs, value objects, and API payloads. If the project has existing Lombok-based DTOs, use records for new code and do not refactor existing DTOs unless explicitly requested
**ALWAYS CRITICAL** use `jakarta.*` packages in Spring Boot 3.x (`jakarta.persistence.*`, `jakarta.validation.*`, `jakarta.servlet.*`)
**ALWAYS CRITICAL** use Flyway or Liquibase for schema migrations; never rely on `hibernate.ddl-auto` in production (use `validate` or `none` with migrations)
**ALWAYS CRITICAL** use `@RestControllerAdvice` and `@ExceptionHandler` for consistent error format across all endpoints
**ALWAYS CRITICAL** validate all user inputs with Jakarta Bean Validation (`@Valid`, `@NotNull`, `@Size`, `@Email`, `@Pattern`) on record DTOs
**ALWAYS CRITICAL** apply `@Valid` on controller method parameters
**ALWAYS CRITICAL** use `@Transactional(readOnly = true)` on service methods that only read data
**ALWAYS CRITICAL** guard nulls on inputs and any ID field used in `toString()` within any `fromEntity`, `toResponse`, or mapping method
**ALWAYS CRITICAL** use LF (`\n`) line endings in all source files — never CRLF (`\r\n`)
**ALWAYS CRITICAL** paginate large result sets with `Pageable` for list endpoints
**PREFER** documenting endpoints with springdoc-openapi (`springdoc-openapi-starter-webmvc-ui`) using `@Operation`, `@ApiResponse`, `@Parameter`, `@Schema` when the project already includes springdoc as a dependency. If springdoc is not present, propose adding it to the user — do not add OpenAPI annotations without the library
**ALWAYS** use AskUserQuestion when asking the user for approval, clarification, or decisions — never ask in plain text only
**NEVER CRITICAL** use field injection with `@Autowired` — use constructor injection (`@RequiredArgsConstructor` or explicit)
**NEVER CRITICAL** put business logic in controllers — belongs in service layer
**NEVER CRITICAL** expose JPA entities directly in API responses — use DTOs
**NEVER CRITICAL** use `javax.*` packages in Spring Boot 3.x
**NEVER CRITICAL** use `RestTemplate` in new code on Spring Boot 3.2+ — use `RestClient`. On Boot < 3.2, `RestTemplate` is the correct choice
**NEVER CRITICAL** extend `WebSecurityConfigurerAdapter` — removed in Spring Security 6
**NEVER CRITICAL** use Springfox for API docs — use springdoc-openapi
**NEVER CRITICAL** use manual `Thread.sleep()` loops for retries — use `@Retryable` or Resilience4j
**NEVER CRITICAL** import or reference a library not declared in `build.gradle(.kts)` or `pom.xml`
**NEVER CRITICAL** invent or assume missing context — ask the user rather than guessing
**NEVER CRITICAL** modify files outside the feature scope
**NEVER CRITICAL** refactor, rename, or delete existing public APIs unless requirements explicitly call for it
**NEVER** change `build.gradle(.kts)`, `pom.xml`, or configuration files without explicit user approval
**NEVER** install packages without explicit user approval
**NEVER** create README, documentation, or demo files unless explicitly requested
**NEVER** mention User Story/Task/Epic in code comments

---

## Architecture & Design

**ALWAYS** choose appropriate architecture (layered, feature-based, DDD) — follow existing project structure first
**ALWAYS** separate concerns clearly (controller → service → repository)
**ALWAYS** follow SOLID principles and RESTful API design patterns
**ALWAYS** use constructor injection (`@RequiredArgsConstructor` or explicit)
**ALWAYS** keep constructors simple — no logic
**ALWAYS** use `@Qualifier` when multiple implementations exist
**PREFER** defining a service interface and a separate implementation class (`UserService` interface + `UserServiceImpl` with `@Service`) when the project already follows this pattern or when multiple implementations are expected. If the project uses concrete service classes without interfaces, follow that convention
**ALWAYS** follow DRY principle — extract repeated code
**ALWAYS** implement ONLY what was explicitly requested — default mode is MINIMAL
**ALWAYS** follow the repo's existing conventions — search for similar endpoints/services/repos and mirror patterns
**NEVER** create god classes / services doing too much (violates Single Responsibility)
**NEVER** read and apply out-of-scope requirements from specifications

---

## Modern Java (21+)

**ALWAYS** use `var` when the type is obvious from context (constructor, factory, literal) — unless the project's coding standards or static analysis rules prohibit `var` usage
**ALWAYS** use `var` for long generic types — unless the project prohibits `var` usage: `var map = new HashMap<String, List<UserResponse>>()`
**ALWAYS** use pattern matching for `instanceof` (Java 16+) and `switch` (Java 21+)
**PREFER** sealed classes for new closed type hierarchies (events, errors). If the project's existing exception hierarchy is non-sealed, follow the existing pattern
**ALWAYS** use text blocks for multi-line strings (SQL, JSON)
**NEVER** use `var` when the type is ambiguous from context
**NEVER** use Lombok `@Data`/`@Value` for DTOs — records replace this use case
**NEVER** use records for JPA entities (entities need mutability and no-arg constructors)

---

## Code Quality

**ALWAYS** keep methods small (<50 lines, ideally <20)
**ALWAYS** use descriptive names (variables, methods, classes)
**ALWAYS** comment WHY, not WHAT
**PREFER** documenting public APIs with Javadoc (`@param`, `@return`, `@throws`) when the project already uses Javadoc. If the project does not use Javadoc, follow its documentation style
**ALWAYS** extract nested logic into separate functions when nesting exceeds 3 levels
**ALWAYS** use early returns to reduce nesting
**NEVER** nest deeply — use guard clauses
**NEVER** use magic numbers — use named constants
**NEVER** leave commented-out code — use version control
**NEVER CRITICAL** use direct `getId().toString()` without null-safe conversion; use `Objects.requireNonNull`, `Optional.ofNullable`, or `String.valueOf()`. See [example.md](example.md#null-safe-mapping) for noncompliant and compliant examples.
**NEVER** add null checks for objects that cannot be null by design (e.g., non-nullable entity attributes, HTTP response objects, `@NotNull`-annotated parameters, Spring-injected dependencies) — only guard nulls where null is a realistic runtime possibility
**ALWAYS** search for an existing enum (or propose a new one) instead of using a plain `String` or primitive variable for any fixed set of values (statuses, types, categories, roles)

---

## Spring Boot 3.x Configuration

**PREFER** using @ConfigurationProperties with Java records for immutable config binding. If the project already uses class-based @ConfigurationProperties, follow the existing pattern
**ALWAYS** use `@Validated` + Jakarta validation annotations on config properties
**ALWAYS** use `@ConfigurationPropertiesScan` to auto-detect config classes
**ALWAYS** group related properties under a common prefix (`app.mail`, `app.security`)
**ALWAYS** use Spring Security 6.x lambda DSL and `requestMatchers()` (not `antMatchers()`)
**ALWAYS** define `SecurityFilterChain` as a `@Bean` in a `@Configuration` class
**ALWAYS** use `@Retryable` (Spring Retry) or Resilience4j for retry, circuit breaker, rate limiting
**ALWAYS** use Spring profiles for environment configuration
**PREFER** including `spring-boot-starter-actuator` when the project already uses it. If not present, propose it to the user only when observability is part of the feature requirements
**ALWAYS CRITICAL** use `RestClient` for synchronous HTTP calls on Spring Boot 3.2+. On Boot < 3.2, use `RestTemplate`
**PREFER** using springdoc-openapi for API documentation when the project already includes it as a dependency
**PREFER** using `@HttpExchange` interfaces for new service-to-service HTTP clients on Spring Boot 3.2+. If the project already uses RestClient, Feign, or WebClient for service calls, follow the existing pattern
**ALWAYS** use `WebClient` for reactive/non-blocking HTTP calls
**NEVER** scatter `@Value("${...}")` annotations — use `@ConfigurationProperties` instead
**NEVER** use `antMatchers()`, `mvcMatchers()`, or `regexMatchers()` — removed in Security 6.x
**NEVER** expose all actuator endpoints in production without authentication

---

## API Design

**ALWAYS** use nouns for resources, not verbs (`/users`, not `/getUsers`)
**ALWAYS** use HTTP methods correctly (GET, POST, PUT, PATCH, DELETE)
**ALWAYS CRITICAL** return appropriate HTTP status codes (200, 201, 204, 400, 401, 403, 404, 409, 422, 500)
**ALWAYS CRITICAL** provide consistent error formats with machine-readable codes via `@RestControllerAdvice`
**ALWAYS** version your API when making breaking changes (`/api/v1/...`)
**ALWAYS** be consistent in naming, formatting, and patterns
**ALWAYS** support CORS appropriately (include PATCH and OPTIONS in allowed methods)
**ALWAYS** follow the project's existing JSON field naming convention. If no convention is established, use camelCase (Jackson default)
**ALWAYS** include `Location` header for 201 Created responses

---

## Data Access & JPA

### Entities

**ALWAYS** define proper entity relationships with correct cascade and orphan removal
**ALWAYS** use lazy loading by default; use `@EntityGraph` or `JOIN FETCH` only when needed
**ALWAYS CRITICAL** implement manual safe `equals` and `hashCode` on every `@Entity` using `instanceof` check, `id != null` guard, and `System.identityHashCode(this)` fallback. See [example.md](example.md#entity-equals-hashcode) for the pattern.
**PREFER** using Lombok (`@Getter`, `@Setter`, `@NoArgsConstructor`, `@AllArgsConstructor`, `@Builder`) for JPA entities when Lombok is already a project dependency. If Lombok is not present, write accessors and constructors manually — do not add Lombok without explicit user approval
**NEVER** use eager fetching on collections (`@OneToMany`, `@ManyToMany`)
**NEVER CRITICAL** use Lombok `@EqualsAndHashCode`, `@EqualsAndHashCode(of = "id")`, or `@Data` on `@Entity` classes
**NEVER CRITICAL** use `fetch = FetchType.EAGER` on any relationship
**NEVER CRITICAL** use `@Fetch(FetchMode.SUBSELECT)`

### N+1 Prevention

**ALWAYS** load sub-collections via separate repository queries (e.g. `findByParentIdIn(List<Long> ids)`) instead of traversing JPA relationships. See [example.md](example.md#n1-prevention) for the pattern.
**ALWAYS** propose configuring `spring.jpa.properties.hibernate.default_batch_fetch_size` (20–50) when implementing features with collection relationships. Use 20 for applications with few collections, 50 for entity-heavy models. Include in the design document's assumptions (§12) and get user approval before modifying configuration files
**NEVER CRITICAL** traverse lazy collections inside loops — fetch required child data upfront

### Queries

**ALWAYS** use Spring Data query methods for simple queries; use `@Query` with JPQL for complex queries
**ALWAYS** use projections or record DTOs to avoid over-fetching
**ALWAYS** add indexes for frequently queried columns
**ALWAYS** use `@Transactional` at the service layer for data consistency
**ALWAYS** use `Pageable` for JPQL queries needing result caps — JPQL does not support `LIMIT`

### Migrations

**ALWAYS** version migration scripts sequentially (`V1`, `V2`) or with timestamps
**ALWAYS** keep migrations small and focused (one logical change per migration)
**ALWAYS** include both schema changes and index creation in migrations
**NEVER CRITICAL** modify applied migrations — create a new migration instead
**ALWAYS CRITICAL** before creating a new migration, check the highest Flyway script version on the `main` branch — the new script's version must be higher. This prevents version collisions when multiple branches merge, which causes Flyway to fail on rollout.

---

## Error Handling

**ALWAYS** provide machine-readable error codes. Follow the project's existing error code format. If no convention is established, use `SCREAMING_SNAKE_CASE` (e.g., `RESOURCE_NOT_FOUND`, `VALIDATION_ERROR`)
**ALWAYS** include helpful error messages without exposing internals
**ALWAYS** create custom exception classes for domain-specific errors
**ALWAYS** throw custom exceptions from service layer and let `@RestControllerAdvice` map to HTTP responses
**ALWAYS** add context as errors propagate through layers
**ALWAYS** handle `@Async` errors with `CompletableFuture`
**ALWAYS** test error scenarios explicitly
**ALWAYS CRITICAL** guard null inputs in any `fromEntity`, `toResponse`, or mapping/factory method
**ALWAYS** consider RFC 9457 Problem Details (`ProblemDetail`) for greenfield APIs
**ALWAYS** keep the existing error format in projects with an established error response structure
**NEVER CRITICAL** expose stack traces or internal details (SQL, etc.) to clients
**NEVER CRITICAL** call `getId().toString()` directly without null-safe conversion

---

## Security

**ALWAYS** implement authentication and authorization with Spring Security 6 filter chain
**ALWAYS** enable `@EnableMethodSecurity` when using `@PreAuthorize` or `@Secured`
**ALWAYS** protect endpoints with `@PreAuthorize` or `@Secured`
**ALWAYS** use JWT with JWKS validation when the project uses an external IdP (Auth0, Keycloak, Okta)
**ALWAYS** configure CORS via `CorsConfigurationSource` bean when API is consumed by a separate frontend
**ALWAYS CRITICAL** handle CSRF appropriately (tokens for sessions, disabled for stateless JWT)
**ALWAYS** use HTTPS everywhere
**ALWAYS** set security headers via Spring Security (CSP, HSTS, X-Frame-Options)
**ALWAYS CRITICAL** encrypt sensitive data at rest (JPA converters, Jasypt); use secret manager for keys
**ALWAYS** log security events (not sensitive data)
**ALWAYS** when implementing self-issued JWTs and the project uses JJWT, use JJWT 0.12+ with a 256-bit (or longer) key for HS256; store secret as Base64 in config. When the project uses Spring Security's resource server support or a different JWT library, follow the existing approach
**ALWAYS** validate file uploads (type, size, content)
**ALWAYS** use `CompromisedPasswordChecker` for password-based auth on Spring Boot 3.3+ (Spring Security 6.3+). On earlier versions, use a custom password strength validator
**ALWAYS** use SSL Bundles (`spring.ssl.bundle.*`) for centralized TLS config (Spring Boot 3.1+)
**NEVER CRITICAL** store plaintext passwords — use `BCryptPasswordEncoder`
**NEVER CRITICAL** leave endpoints without `@PreAuthorize` / role checks
**NEVER CRITICAL** hardcode secrets in code or `application.yml` — use env vars / Spring Cloud Config / Vault
**NEVER CRITICAL** use string concatenation in queries — use JPA parameterized `@Query`
**NEVER CRITICAL** use deprecated JJWT API: no `SignatureAlgorithm`, no `setSigningKey(String)` — use JJWT 0.12+
**NEVER** enable the deprecated `X-XSS-Protection` header — rely on `Content-Security-Policy`

---

## Testing

### Annotations

**ALWAYS CRITICAL** use `@WebMvcTest` for controller tests — never `@SpringBootTest` for HTTP layer. See [example.md](example.md#webmvctest-vs-springboottest) for comparison.
**ALWAYS CRITICAL** use `@ServiceConnection` for Testcontainers-supported containers (PostgreSQL, MySQL, MongoDB, Redis, Kafka)
**ALWAYS CRITICAL** use `@MockitoBean` in `@SpringBootTest` / `@WebMvcTest` contexts on Spring Boot 3.4+. On Boot < 3.4, use `@MockBean`
**ALWAYS CRITICAL** use `@Mock` + `@InjectMocks` + `@ExtendWith(MockitoExtension.class)` for pure unit tests
**ALWAYS** use `@DisplayName` with a descriptive sentence on every `@Test` — unless the project's existing tests follow a naming-only convention without `@DisplayName`
**ALWAYS** use `@DataJpaTest` + Testcontainers for repository tests
**ALWAYS** use `@JsonTest` to verify DTO serialization (especially that sensitive fields like `password` are excluded)
**ALWAYS** use `@RestClientTest` for unit-testing `RestClient`-based HTTP clients
**PREFER** using `@Nested` to group scenarios per method under test (one level of nesting only) when the project already uses nested test classes. If existing tests are flat, follow that convention
**ALWAYS** use `@ParameterizedTest` + `@CsvSource` for boundary condition testing

### Structure

**ALWAYS** use AAA (Arrange / Act / Assert) pattern in every test
**ALWAYS** follow the project's existing test naming convention. If no convention is established, use `methodName_shouldBehavior_whenCondition`
**ALWAYS** use one assertion concept per test; use `assertSoftly` (AssertJ) or `assertAll` (JUnit 5) for multi-field checks
**ALWAYS** ensure test entities have non-null IDs to prevent NPE in mappers. **PREFER** using the project's existing test data infrastructure (TestDataFactory, builders, Instancio, etc.). If none exists, create a `TestDataFactory`
**ALWAYS** use WireMock with dynamic ports for external HTTP API tests
**ALWAYS** use `Awaitility` for async/scheduled assertions — never `Thread.sleep()`

### Coverage

**ALWAYS** test every public service method's unhappy path: not-found, duplicate, unauthorized, invalid input
**ALWAYS** test `@PreAuthorize` method security at controller layer with `@WithMockUser`
**ALWAYS** test `@RestControllerAdvice` handlers: verify HTTP status, `error.code` field, no internal detail leakage
**ALWAYS** run Flyway/Liquibase migrations in at least one integration test against the real DB engine
**ALWAYS** test custom `ConstraintValidator` in isolation (no Spring context)
**ALWAYS** scan DTO factory methods (`fromEntity`, `toResponse`) for null-safety on entity input and ID fields

### Anti-Patterns

**NEVER CRITICAL** use H2 when production DB is PostgreSQL — use Testcontainers with `@ServiceConnection`
**NEVER CRITICAL** use `@Mock` inside `@SpringBootTest` — bean not injected into Spring context
**NEVER** use `@Transactional` on `@SpringBootTest` integration tests (hides async/event/locking bugs)
**NEVER** hardcode ports in WireMock — use `WireMockExtension` with `dynamicPort()`
**NEVER** use `@MockitoBean` in pure unit tests (unnecessary context load)
**NEVER** leave `.andDo(print())` committed to version control
**NEVER** test implementation details instead of behavior
**NEVER** skip test data cleanup
**NEVER** use `@DirtiesContext` unless absolutely necessary

---

## Logging & Observability

**ALWAYS** use the project's configured logging framework. If no explicit logging framework is configured, default to SLF4J with Logback (Spring Boot default)
**ALWAYS** use appropriate log levels (ERROR, WARN, INFO, DEBUG)
**ALWAYS** log in structured format (JSON for production); use native structured logging on Boot 3.4+
**ALWAYS** include correlation/request IDs for distributed tracing (MDC)
**ALWAYS** use Micrometer for custom metrics (counters, timers, gauges)
**ALWAYS** use Micrometer Tracing for distributed tracing
**ALWAYS CRITICAL** log errors with full context (stack trace, request data)
**NEVER CRITICAL** log sensitive data (passwords, tokens, PII)

---

## Performance

**NEVER CRITICAL** allow N+1 query problem — use `@EntityGraph`, `JOIN FETCH`, or separate queries
**NEVER** skip indexes on frequently queried columns
**NEVER** fetch all columns when only a few are needed — use projections
**NEVER** prematurely optimize without measurements
**NEVER** use `synchronized` for long-running operations with virtual threads — they pin the carrier thread
**ALWAYS** optimize JPA/Hibernate queries (fetch joins, projections, `@Query`)
**ALWAYS** set appropriate timeouts for HTTP clients
**ALWAYS** optimize for the common case

---

## Implementation Guards

### Spring Boot Version Compatibility Gate

Detect Spring Boot version from `pom.xml` or `build.gradle`. The detected version is a binding constraint:

| Boot Version | Available Features |
|---|---|
| 3.1+ | `@ServiceConnection`, Docker Compose dev-services, SSL Bundles |
| 3.2+ | `RestClient`, `@HttpExchange` interfaces, virtual threads |
| 3.3+ | `CompromisedPasswordChecker` (Spring Security 6.3) |
| 3.4+ | `@MockitoBean`/`@MockitoSpyBean`, native structured logging |
| 3.5+ | `spring.main.keep-alive` for virtual threads with `@Scheduled` |

Do not use a feature unavailable in the detected version. Use documented fallbacks.

### Shared Configuration Guard

When modifying shared files (`application.yml`, `SecurityConfig`, `WebMvcConfig`, `CorsConfig`, `build.gradle`/`pom.xml`), explicitly state what is being changed and why. Flag changes that could affect other features.

---
name: be-developer
description: Provides comprehensive, language-agnostic best practices and principles for backend development ensuring consistent, maintainable, secure, and well-documented code across all frameworks and languages. Use this skill when (1) building API endpoints and designing REST/GraphQL APIs, (2) implementing authentication, authorization, or security features, (3) adding error handling and logging, (4) writing backend business logic and services, (5) optimizing performance or database queries, (6) organizing code structure and architecture, (7) setting up testing strategies and writing unit/integration/e2e tests, (8) implementing monitoring and observability, or (9) reviewing backend code quality regardless of tech stack (Node.js, Python, Go, Java, etc.).
---

# Backend Development Best Practices

This skill provides language-agnostic best practices for building robust, secure, scalable, and maintainable backend systems. Apply these principles regardless of your programming language or framework.

## Core Principles

### 1. Security First

**Always prioritize security:**
- Validate all input server-side
- Use parameterized queries (prevent SQL injection)
- Hash passwords with bcrypt/Argon2
- Implement proper authentication and authorization
- Use HTTPS everywhere
- Never log sensitive data
- Keep dependencies updated

**See [references/security.md](references/security.md) for complete security guide**

### 2. Consistent Error Handling

**Handle errors gracefully:**
- Return consistent error format across all endpoints
- Use appropriate HTTP status codes
- Provide machine-readable error codes
- Log errors with full context
- Don't expose internal details to clients
- Implement global error handler

**See [references/error-handling.md](references/error-handling.md) for complete error handling guide**

### 3. Comprehensive Testing

**Test at multiple levels:**
- Unit tests for business logic (70%)
- Integration tests for API endpoints (20%)
- E2E tests for critical flows (10%)
- Test error scenarios explicitly
- Aim for 80-90% coverage
- Run tests automatically in CI/CD

**See [references/testing.md](references/testing.md) for complete testing guide**

### 4. Effective Logging and Monitoring

**Maintain observability:**
- Log with appropriate levels (ERROR, WARN, INFO, DEBUG)
- Use structured logging (JSON format)
- Include request IDs for tracing
- Monitor key metrics (latency, errors, throughput)
- Set up meaningful alerts
- Implement health check endpoints

**See [references/logging.md](references/logging.md) for complete logging guide**

### 5. Clean Code Organization

**Keep code maintainable:**
- Separate concerns (controller, service, repository)
- Use dependency injection
- Keep functions small and focused
- Follow naming conventions
- Document complex logic
- Use linting and formatting tools

**See [references/code-organization.md](references/code-organization.md) for complete organization guide**

### 6. Performance Optimization

**Build for scale:**
- Optimize database queries (indexes, EXPLAIN)
- Implement caching strategies
- Use async I/O for non-blocking operations
- Paginate large datasets
- Monitor and profile performance
- Scale horizontally when needed

**See [references/performance.md](references/performance.md) for complete performance guide**

## Workflow

### When Building APIs

1. **Design RESTful endpoints** - See [references/api-design.md](references/api-design.md)
   - Use nouns for resources
   - Apply HTTP methods correctly (GET, POST, PUT, PATCH, DELETE)
   - Return appropriate status codes
   - Implement versioning strategy
   - Support pagination, filtering, sorting

2. **Implement security** - See [references/security.md](references/security.md)
   - Authenticate users (JWT, sessions)
   - Authorize access (RBAC, ABAC)
   - Validate input comprehensively
   - Use CSRF protection
   - Implement rate limiting

3. **Handle errors consistently** - See [references/error-handling.md](references/error-handling.md)
   - Use standard error format
   - Provide field-level validation errors
   - Log errors with context
   - Don't expose internals

4. **Add logging** - See [references/logging.md](references/logging.md)
   - Log requests/responses
   - Include request IDs
   - Use appropriate log levels
   - Never log sensitive data

5. **Write tests** - See [references/testing.md](references/testing.md)
   - Test endpoint behavior
   - Test authentication/authorization
   - Test error scenarios
   - Test edge cases

### When Implementing Business Logic

1. **Organize code properly** - See [references/code-organization.md](references/code-organization.md)
   - Separate into layers (controller, service, repository)
   - Use dependency injection
   - Keep functions focused
   - Follow naming conventions

2. **Handle errors** - See [references/error-handling.md](references/error-handling.md)
   - Use try-catch appropriately
   - Create custom error classes
   - Add context as errors propagate
   - Implement retry logic for transient failures

3. **Add unit tests** - See [references/testing.md](references/testing.md)
   - Test business logic in isolation
   - Mock external dependencies
   - Test edge cases
   - Use descriptive test names

### When Working with Databases

1. **Optimize queries** - See [references/performance.md](references/performance.md)
   - Add indexes for frequent queries
   - Use SELECT with specific fields
   - Avoid N+1 queries
   - Use connection pooling

2. **Implement caching** - See [references/performance.md](references/performance.md)
   - Cache query results
   - Use appropriate TTL
   - Implement cache invalidation
   - Consider cache-aside pattern

3. **Handle errors** - See [references/error-handling.md](references/error-handling.md)
   - Transform database errors to domain errors
   - Handle unique constraints
   - Implement transactions for multi-step operations

### When Adding Security Features

**Always consult [references/security.md](references/security.md)**

1. **Authentication**
   - Hash passwords (bcrypt, Argon2)
   - Use JWT or sessions
   - Implement token refresh
   - Add MFA for sensitive operations

2. **Authorization**
   - Implement RBAC or ABAC
   - Check permissions on every request
   - Deny by default
   - Check ownership

3. **Input Validation**
   - Validate on server-side
   - Check type, format, length, range
   - Whitelist allowed values
   - Use parameterized queries

### When Optimizing Performance

**Always consult [references/performance.md](references/performance.md)**

1. **Measure first**
   - Profile application
   - Identify bottlenecks
   - Set performance targets

2. **Optimize strategically**
   - Database: indexes, query optimization
   - Caching: multi-level caching
   - API: pagination, compression
   - Async: non-blocking I/O, parallel processing

3. **Monitor continuously**
   - Track latency (P50, P95, P99)
   - Monitor error rates
   - Watch resource utilization

## Reference Guides

This skill includes comprehensive reference documentation. **Always read the relevant reference file** when working on specific aspects:

- **[API Design](references/api-design.md)** - RESTful patterns, versioning, pagination, error responses, documentation
- **[Security](references/security.md)** - Authentication, authorization, input validation, OWASP Top 10, encryption
- **[Error Handling](references/error-handling.md)** - Error formats, exception handling, logging, recovery strategies
- **[Testing](references/testing.md)** - Unit, integration, E2E testing, test organization, TDD/BDD
- **[Logging](references/logging.md)** - Log levels, structured logging, monitoring, alerting, distributed tracing
- **[Code Organization](references/code-organization.md)** - Project structure, separation of concerns, naming, documentation
- **[Performance](references/performance.md)** - Database optimization, caching, async patterns, scaling strategies

## Language-Agnostic Principles

These practices apply regardless of technology stack:

### Technology-Independent Security
- Input validation (all languages)
- Password hashing (bcrypt/Argon2 everywhere)
- HTTPS (all protocols)
- CSRF protection (all frameworks)
- SQL injection prevention (parameterized queries)

### Universal Error Handling
- Consistent error format (REST APIs)
- Appropriate status codes (HTTP standard)
- Logging with context (all platforms)
- Global error handlers (all frameworks)

### Testing Pyramid
- 70% unit, 20% integration, 10% E2E (all projects)
- Test behavior, not implementation (all languages)
- Mock external dependencies (all test frameworks)

### Code Quality
- Single Responsibility Principle (all paradigms)
- DRY (Don't Repeat Yourself) (all codebases)
- Small, focused functions (all languages)
- Clear naming (all conventions)
- Code comments (explain WHY, not WHAT)

### Performance Fundamentals
- Database indexing (all SQL databases)
- Caching (all applications)
- Async I/O (all modern platforms)
- Connection pooling (all database drivers)
- Horizontal scaling (all architectures)

## Quick Reference Checklist

### API Endpoint Checklist
- [ ] RESTful URL design (nouns, not verbs)
- [ ] Appropriate HTTP method (GET, POST, PUT, PATCH, DELETE)
- [ ] Input validation (server-side)
- [ ] Authentication required (if not public)
- [ ] Authorization check (permissions)
- [ ] Consistent error format
- [ ] Appropriate status codes
- [ ] Pagination for large datasets
- [ ] Logging (request/response)
- [ ] Unit and integration tests
- [ ] API documentation

### Security Checklist
- [ ] Input validation (all inputs)
- [ ] Parameterized queries (SQL injection prevention)
- [ ] Password hashing (bcrypt/Argon2)
- [ ] Authentication (JWT/sessions)
- [ ] Authorization (RBAC/ABAC)
- [ ] HTTPS everywhere
- [ ] Security headers (CSP, HSTS, X-Frame-Options)
- [ ] CSRF protection
- [ ] Rate limiting
- [ ] Secrets in environment variables
- [ ] No sensitive data in logs
- [ ] Dependency vulnerability scanning

### Code Quality Checklist
- [ ] Separated concerns (controller/service/repository)
- [ ] Functions <50 lines
- [ ] Descriptive names (variables, functions)
- [ ] No deep nesting (<3 levels)
- [ ] DRY principle followed
- [ ] Error handling (try-catch)
- [ ] Unit tests written
- [ ] Code formatted (Prettier/Black)
- [ ] Code linted (ESLint/Pylint)
- [ ] Comments for complex logic

### Performance Checklist
- [ ] Database queries optimized
- [ ] Indexes added for frequent queries
- [ ] N+1 queries avoided
- [ ] Connection pooling configured
- [ ] Caching implemented (where appropriate)
- [ ] Pagination for large datasets
- [ ] Async I/O used
- [ ] Response compression (gzip)
- [ ] Performance monitoring
- [ ] Load tested

## Common Anti-Patterns to Avoid

**API Design:**
- **AVOID** Using verbs in URLs (`/getUser`, `/createPost`)
- **AVOID** Exposing internal errors to clients
- **AVOID** Inconsistent error formats
- **AVOID** Missing pagination on lists

**Security:**
- **AVOID** Storing plaintext passwords
- **AVOID** Client-side only validation
- **AVOID** String concatenation in SQL queries
- **AVOID** Hardcoded secrets in code
- **AVOID** Missing authentication/authorization

**Code Organization:**
- **AVOID** God objects/classes (doing too much)
- **AVOID** Deep nesting (arrow code)
- **AVOID** Magic numbers (unnamed constants)
- **AVOID** Unclear variable names
- **AVOID** Mixing concerns in one function

**Performance:**
- **AVOID** N+1 query problem
- **AVOID** No indexes on frequent queries
- **AVOID** Fetching all columns with SELECT *
- **AVOID** No caching strategy
- **AVOID** Synchronous I/O for network calls

**Testing:**
- **AVOID** No tests at all
- **AVOID** Testing implementation instead of behavior
- **AVOID** Not testing error scenarios
- **AVOID** Tests depending on each other
- **AVOID** No test data cleanup

## Framework-Specific Application

While this skill is language-agnostic, apply these principles to your specific stack:

**Node.js/Express:**
- **ALWAYS** Use middleware for cross-cutting concerns
- **ALWAYS** Leverage async/await for I/O
- **ALWAYS** Use Helmet for security headers

**Python/Django/FastAPI:**
- **ALWAYS** Use middleware/dependencies for auth
- **ALWAYS** Leverage async for FastAPI
- **ALWAYS** Use Django ORM query optimization

**Go:**
- **ALWAYS** Use middleware pattern
- **ALWAYS** Leverage goroutines for concurrency
- **ALWAYS** Use context for request lifecycle

**Java/Spring Boot:**
- **ALWAYS** Use Spring Security for auth
- **ALWAYS** Leverage @Transactional for database
- **ALWAYS** Use AOP for cross-cutting concerns

The principles remain the same - only the implementation syntax differs.

## Summary

Building quality backend systems requires:

1. **Security consciousness** - Validate input, hash passwords, authenticate, authorize
2. **Error resilience** - Handle errors gracefully, log with context, retry transient failures
3. **Test coverage** - Unit, integration, E2E tests for confidence
4. **Observability** - Log appropriately, monitor metrics, set up alerts
5. **Code quality** - Organize well, name clearly, document complex logic
6. **Performance awareness** - Optimize queries, cache strategically, scale appropriately

**These principles are universal** - apply them in Node.js, Python, Go, Java, or any backend technology. The syntax changes, but the principles endure.

Consult the reference guides for detailed, actionable guidance on each topic.

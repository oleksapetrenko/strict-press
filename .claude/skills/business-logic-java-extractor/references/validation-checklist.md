# Validation Checklist

## Overview

Use this checklist to ensure documentation completeness before finalizing.

## Code Reference Validation

- [ ] All code references use the required format: [`FileName.java:LINE`](path/to/FileName.java#LLINE)
- [ ] Every key class is referenced with exact file paths and line numbers
- [ ] Every key method is referenced with exact line numbers
- [ ] All `@Query` annotations are referenced with exact line numbers
- [ ] All database migration scripts are referenced with exact paths
- [ ] No vague references to code without specific locations

## Mermaid Diagram Validation

- [ ] All required diagrams are present
- [ ] All diagrams use proper triple backtick fencing
- [ ] Node and edge labels are formatted correctly per diagram type
- [ ] Class diagram: no quotes around class names
- [ ] ER diagram: no quotes around entity names; quotes on relationship labels
- [ ] Flowchart: quotes around node text and edge labels
- [ ] Sequence diagram: no quotes for participant names
- [ ] All diagrams render correctly (no syntax errors)

### Required Diagrams

- [ ] **Service map** — all services, inter-service communication
- [ ] **Spring layer class diagram** — Controller → Service → Repository → Entity with method signatures
- [ ] **Database ER diagram** — tables, relationships, column types, index annotations
- [ ] **Business logic flowchart** — request to response flow with all branches
- [ ] **Sequence diagram (main flow)** — detailed sequence through all layers
- [ ] **Sequence diagram (inter-service call)** — if applicable, cross-service calls with resilience
- [ ] **RBAC matrix** — roles × permissions, data masking rules
- [ ] **State diagram (lifecycle)** — entity state transitions
- [ ] **Database index decision tree** — index selection per query type
- [ ] **Configuration profile diagram** — how dev/staging/prod profiles differ

## Content Completeness

### 1. Repository Overview & Service Map

- [ ] All services/modules listed with names and responsibilities
- [ ] Feature ownership clearly identified
- [ ] Request routing documented (client → gateway → service)
- [ ] Build tool and artifact IDs documented
- [ ] Key dependencies listed (Spring Boot, JPA, Security, Cloud, etc.)

### 2. Class & Layer Structure

- [ ] Full Spring layer stack documented (controller → service → repository → entity)
- [ ] Class hierarchy and inheritance documented
- [ ] DTO/mapper chain documented
- [ ] Feign clients / WebClient beans documented (if applicable)
- [ ] Dependency injection strategy documented

### 3. Database Schema & Data Dictionary

- [ ] All tables with full column metadata (type, nullable, default, constraints)
- [ ] All indexes documented with type (B-tree/GIN/GiST) and purpose
- [ ] Full-text search / trigram configuration documented (if applicable)
- [ ] ERD covers all tables touched by the feature
- [ ] JSONB structures documented (if used)
- [ ] Migration script references included
- [ ] Foreign key cascade behavior documented (ON DELETE, ON UPDATE)

### 4. Business Logic Algorithm

- [ ] All entry points documented with HTTP method, path, parameters
- [ ] Every operational mode has query implementation documented
- [ ] Index hit analysis per query mode
- [ ] Advanced search features documented (fuzzy, full-text, etc.)
- [ ] Pagination, sorting, and filtering logic documented
- [ ] Result transformation chain documented
- [ ] Leading-wildcard handling documented (if applicable)

### 5. Inter-Service Communication

- [ ] All service-to-service calls documented with contracts
- [ ] Resilience patterns documented (circuit breaker, retry, timeout)
- [ ] Event publishing documented (if applicable)
- [ ] Service discovery mechanism documented

### 6. API Contracts

- [ ] All endpoints with full OpenAPI-compatible spec
- [ ] Request/response schemas documented
- [ ] All error codes documented
- [ ] Rate limiting documented (if applicable)
- [ ] Idempotency handling documented (if applicable)
- [ ] Example requests and responses included

### 7. Security

- [ ] JWT validation mechanism documented
- [ ] RBAC matrix complete (roles × actions)
- [ ] Data masking rules by role documented (if applicable)
- [ ] Sensitive data handling documented
- [ ] Multi-tenancy isolation documented (if applicable)
- [ ] CORS configuration documented
- [ ] Audit logging documented

### 8. Observability

- [ ] MDC fields documented
- [ ] Log levels documented per class
- [ ] Micrometer metrics documented
- [ ] Distributed tracing spans documented
- [ ] Health checks documented
- [ ] Structured logging format documented

### 9. Configuration

- [ ] All relevant `application.yml` / `application.properties` keys documented
- [ ] Profile differences documented (dev / staging / prod)
- [ ] Externalized config sources documented
- [ ] Feature flags documented (if applicable)
- [ ] Environment variables documented

### 10. Performance

- [ ] N+1 risks identified and mitigations documented
- [ ] Connection pool settings documented
- [ ] Caching strategy documented (if applicable)
- [ ] Query timeout settings documented
- [ ] EXPLAIN plans or index analysis included
- [ ] Performance metrics included (execution time, rows scanned)

### 11. Testing

- [ ] Unit test coverage documented
- [ ] Integration test coverage documented
- [ ] Repository test coverage documented
- [ ] Controller test coverage documented
- [ ] Testcontainers usage documented (if applicable)
- [ ] Contract tests documented (if applicable)

### 12. Build & Deployment

- [ ] Maven/Gradle module structure documented
- [ ] Docker/Kubernetes config documented (if applicable)
- [ ] CI/CD pipeline steps documented

## Java/Spring Specific Validation

- [ ] Every `@Repository`, `@Service`, `@RestController` class listed with full package name
- [ ] All `@Query` (JPQL and native) quoted in full with parameters documented
- [ ] Transaction boundaries (`@Transactional`) documented for all service methods
- [ ] `Pageable` / `Page<T>` usage documented
- [ ] `countQuery` documented for native queries with pagination
- [ ] `@EntityGraph` / `JOIN FETCH` / `@BatchSize` anti-N+1 strategies documented
- [ ] `@PreAuthorize` / `@Secured` expressions on endpoints documented
- [ ] Spring profiles fully listed
- [ ] `@ConditionalOnProperty` feature flags documented

## Database Specific Validation

### PostgreSQL

- [ ] Index type documented for each index (B-tree, GIN, GiST, Hash, BRIN)
- [ ] Full-text search `tsvector` columns and `to_tsvector()` definitions documented
- [ ] Trigram (`pg_trgm`) indexes documented where fuzzy search is used
- [ ] Leading-wildcard `LIKE '%term%'` queries flagged with index bypass risk
- [ ] `EXPLAIN` plan or index selection analysis present for each search mode
- [ ] `statement_timeout` and query hint settings documented
- [ ] Sequence / UUID primary key strategy documented
- [ ] Row-level security (RLS) policies documented (if present)

### MySQL

- [ ] Index type documented (B-tree, Full-text, Spatial)
- [ ] Full-text index documented (if used)
- [ ] AUTO_INCREMENT strategy documented
- [ ] InnoDB-specific features documented (if used)

## Quality Checks

- [ ] All abbreviations explained on first use (JPA, JPQL, BFF, MDC, etc.)
- [ ] Key developer attention points highlighted (N+1 risks, index selection, etc.)
- [ ] Non-functional constraints documented (max page size, timeouts, rate limits)
- [ ] Uncertain sections marked with **[UNCERTAIN]** and reasoning provided
- [ ] No fabricated SQL, JPQL, or behavior not found in actual code
- [ ] Consistent formatting throughout (headers, tables, code blocks)
- [ ] Proper Markdown syntax (no rendering errors)

## Final Review

- [ ] Documentation is complete and covers all 12 sections
- [ ] All diagrams are present and render correctly
- [ ] All code references are accurate and clickable
- [ ] No placeholder text (TODO, TBD, etc.) remains
- [ ] Documentation is ready for developer consumption

## Incremental Generation Checklist

Use this during generation to track progress:

- [ ] **Phase 1 — Discovery** complete
  - [ ] Services mapped
  - [ ] Classes identified
  - [ ] Database schema discovered

- [ ] **Phase 2 — Business Logic** complete
  - [ ] Request flow traced
  - [ ] Queries documented
  - [ ] Algorithms explained

- [ ] **Phase 3 — Cross-cutting Concerns** complete
  - [ ] Security documented
  - [ ] Observability documented
  - [ ] Configuration documented
  - [ ] Performance analyzed
  - [ ] Testing covered
  - [ ] Build/deployment documented

## Remediation

If any checklist items are not met:

1. Identify all deficiencies
2. Make necessary corrections
3. Ensure all diagrams render with correct Mermaid syntax
4. Add any missing content required by the spec
5. Verify all code references are correctly formatted
6. Re-validate against this checklist

---

**Note**: This checklist should be used as a final validation step before considering the documentation complete. During generation, use the incremental generation checklist to track progress phase by phase.

# Task 1 — Design: Execution Steps

Strict step-by-step procedure for Task 1. Execute in order. Do not skip steps.

---

## Step 0: Validate Prerequisites

1. Verify build tool exists: `pom.xml` or `build.gradle(.kts)`. If not, STOP and ask the user.
2. Verify dependencies are resolved: `mvn dependency:resolve` or Gradle wrapper exists. If not, STOP and ask the user.
3. Check if `PROJECT_SPEC.MD` exists. If missing, STOP and ask the user to run the `be-project-analyzer` skill first. Do not proceed without it — PROJECT_SPEC.MD defines the project's architecture style, build tool, database, testing strategy, and conventions.
4. Ensure output directories exist. Run: `mkdir -p .sdlc-cgen/be/plans .sdlc-cgen/be/temp .sdlc-cgen/validations`

## Step 1: Read Requirements

**If requirements text is provided:**
- **ALWAYS** derive scope from requirements text — NOT from OpenAPI specs alone
- **ALWAYS** implement only what is described in requirements
- **NEVER** implement endpoints present in specs but not described in requirements
- **ALWAYS** identify and highlight as out of scope any spec elements not in requirements

**If no requirements text is provided:** scope comes from the API specification as determined in Step 2.

## Step 2: Determine API Spec Source

Strict priority hierarchy — first match wins:

1. **OpenAPI spec provided** → OpenAPI is the authority on endpoint paths, request/response shapes, and entity structures. Use it as the source of truth for the API contract. Validate that endpoints match the user's requirements.
2. **Data models spec provided** → Use for entity definitions, field types, and relationships.
3. **Requirements text only (no specs)** → Requirements text drives the API contract; design endpoints, DTOs, and entities based on described behavior and existing project patterns.
4. **Nothing provided** → Stop and ask the user before proceeding: *"Please provide requirements, an OpenAPI spec, or a data models spec so I can design the feature."*

**Spec Availability Gate**: Before proceeding past Step 4, check for required specifications:
- **Data models spec** — If not provided and not derivable from requirements, ask: *"No data models spec found. Please provide entity definitions, field types, and relationships so I can implement the correct schema."*
- **OpenAPI spec** — If not provided and the requirements text does not describe endpoint paths, request/response shapes, or is too ambiguous to derive an API contract, ask: *"No OpenAPI spec found and requirements are insufficient to derive an API contract. Please provide an OpenAPI specification or more detailed requirements describing endpoints, request/response shapes, and expected behavior."*
- Wait for user response before proceeding if specs are missing and requirements are insufficient.

## Step 3: Read Project Context

- Read [rules.md](rules.md). **Rules from this file are binding — they govern every decision in the plan and override any agent assumption. There is no valid reason to deviate.**
- Read `PROJECT_SPEC.MD` for project technical details. **PROJECT_SPEC.MD is binding — all architecture, build tool, database, and convention decisions must match it exactly.**
- Scan the existing codebase to identify:
  - Application entrypoint (`@SpringBootApplication`)
  - Existing controller/service/repository structure and naming patterns
  - Dependency injection wiring and configuration style
  - Error handling conventions (`@RestControllerAdvice`)
  - Security configuration patterns (Spring Security filter chain)
  - Database configuration (datasource, JPA settings, migration tool)
  - Response envelope and pagination patterns
- **Record declared dependencies**: Read `build.gradle(.kts)` or `pom.xml` and note all currently declared dependencies. This inventory is a constraint for Task 2 — implementation must not import undeclared libraries.
- Detect Spring Boot version and apply the Version Compatibility Gate from [rules.md](rules.md#implementation-guards).
- Choose architecture style: if the project has an existing structure, follow it; if new, choose layered/feature-based/DDD based on complexity.

## Step 4: Analyze Scope and Structure

1. Read requirements and produce: list feature scope (controllers, services, repositories, entities, DTOs, migrations)
2. Produce: list out-of-scope items
3. Identify existing classes in the project; reuse when suitable; create new only when no existing class fits
4. Produce: list integration points — database tables, external services, security roles, and **external IdP** if the API validates JWTs
5. Produce: list required services, utilities, and shared types
6. Record what exists vs. what must be created
7. For features requiring new dependencies: propose with alternatives (DO NOT add without approval)

## Step 5: Design Feature Architecture

1. Define API contract for each endpoint: HTTP method, path, request model, response model, status codes, error cases, auth requirements
2. Define JPA entities and relationships
3. Define DTOs as Java records (request DTOs with Jakarta Bean Validation, response DTOs)
4. Define repository interfaces and custom query methods
5. Define service layer responsibilities and domain error types
6. **Choose error response strategy**: RFC 9457 Problem Details for greenfield, or match existing project format
7. When database schema changes are needed: plan migration scripts with explicit table and column changes
8. Define security changes: `@PreAuthorize` roles, CORS, CSRF handling
9. Plan testing strategy: unit tests, controller tests, repository tests, integration tests
10. Match file/package structure to existing project layout
11. **File modification manifest**: List all files to be created, modified, or deleted. Task 2 must not touch files outside this manifest.
12. **List assumptions explicitly**: Output a numbered list of all design assumptions. If any cannot be verified, stop and ask.

## Step 6: Create Design Document

- Fill all sections using [feature-design-template.md](../assets/feature-design-template.md)
- Ensure `.sdlc-cgen/be/plans/` directory exists (created in Step 0)
- Write to `.sdlc-cgen/be/plans/spring_feature_developer_[HASH].md` (hash from `openssl rand -hex 8`)
- This document becomes the source of truth for Task 2 — do not deviate from it during implementation

## Step 7: Validate Design Document and Get Approval

Before proceeding to Task 2:

1. Read the design document and confirm these required sections exist:
   - **§1 Scope** (with In Scope and Out of Scope)
   - **§2 API Contract** (with endpoints, DTOs, error strategy)
   - **§3 Entity & Database Design** (with entities and migrations)
   - **§4 Repository Layer**
   - **§5 Service Layer**
   - **§7 Error Handling**
   - **§10 File Structure**
   - **§11 File Modification Manifest**
   - **§12 Dependencies & Assumptions**
   - **§13 Implementation Checklist** (with at least one item)
2. Conditional sections (§6 Security, §8 Logging, §9 Testing Strategy) — verify they exist when the feature requires them
3. If any required section is missing or empty: fix it before proceeding
4. Present the design output (API contract, file modification manifest, entity/DTO definitions, migration plan, and assumptions list) to the user. **Wait for explicit approval before proceeding to Task 2.** If the user requests changes, update the design and re-present. Do not begin implementation until approved.

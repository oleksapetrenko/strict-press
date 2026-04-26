---
name: be-java-spring-developer
description: Use when building or modifying backend features (controllers, services, repositories, security, migrations, tests) in a Java Spring Boot 3.x (Java 21+) application. Trigger whenever the user asks to add an endpoint, create a REST API, implement a service layer, write JPA entities, add Spring Security, create database migrations, or write unit/integration tests for Spring Boot — even if they don't explicitly mention "Spring Boot." Do NOT use for non-code changes (README, CI/CD, Dockerfiles), frontend work (React, Vue, Angular), or one-line config tweaks.
compatibility: Requires Claude Code with file system access, Bash execution, and sub-agent support. Docker required for Testcontainers integration tests.
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Agent
metadata:
  version: 2.1
  category: be-development
  tags: [java, spring-boot, rest-api, jpa, spring-security]
---

# Java Spring Boot Developer

## Overview

Use this skill when you need to implement backend features that involve REST endpoints, service layer logic, JPA entities, database migrations, security configuration, or tests.

**Scope**: This skill implements complete backend features including controllers, services, repositories, entities, DTOs, migrations, security configuration, and tests.

**Co-skills**: This skill depends on and invokes:
- `common-quality-enhancer` — for rules-based code refactoring (Task 3)

## Critical Prerequisites

- **PROJECT_SPEC.MD**: If `PROJECT_SPEC.MD` does not exist in the project root, STOP immediately and ask the user to run the `be-project-analyzer` skill first. Do not proceed without it.
- **Rules**: You MUST STRICTLY FOLLOW all rules from [rules.md](references/rules.md) in every task.
- **Prerequisites**: Before starting, validate that the build tool (`pom.xml` or `build.gradle(.kts)`) exists and ensure `.sdlc-cgen/` output directories are created (see Task 1, Step 0).

## Workflow

**CRITICAL RULE**: When this skill is invoked, you MUST immediately create the following tasks (TODO) structure.

1. **Task 1 - DESIGN**: Analyze requirements, project structure, and design feature architecture
2. **Task 2 - IMPLEMENT**: Create feature files following design
3. **Task 3 - QUALITY REVIEW**: Spawn common-quality-enhancer with files and rules to refactor files
4. **Task 4 - CODE QUALITY VALIDATION**: Run compile, test, and lint directly

### Task 1 - DESIGN

**Purpose**: Analyze requirements, project structure, and existing conventions; then design feature architecture and produce a design document that Task 2 will strictly follow.

**How to execute**: Follow [requirements-reading.md](references/requirements-reading.md) steps 0–7 in order.

**Validation gate**: Design document must contain all required sections (verified in Step 7) and receive explicit user approval before proceeding.

**Next Step**: Proceed to Task 2 after design document is complete, validated, and approved by the user.

### Task 2 - IMPLEMENT

**Purpose**: Create feature files following the design document from Task 1.

**How to execute**:
- Read [rules.md](references/rules.md) and apply during implementation
- Implement every item in the design document's Implementation Checklist (§13) — do not deviate from the plan
- Implement in the order defined in the design document: migrations → entities → DTOs → repositories → services → exception handling → controllers → security → tests
- Do not modify any file not listed in the design document's file modification manifest (§11)

**Validation gate**: All checklist items in §13 must be addressed.

**Next Step**: Proceed to Task 3 after implementation is complete.

### Task 3 - QUALITY REVIEW

**Purpose**: Review and refactor changed files against rules.

**How to execute**: Follow [quality-review.md](references/quality-review.md) steps 1–3 in order.

**Validation gate**: Sub-agent must report successful refactoring (max 3 attempts).

**Next Step**: Proceed to Task 4 after quality review is complete.

### Task 4 - CODE QUALITY VALIDATION

**Purpose**: Compile, run tests, and lint the project. Do NOT start or run the application.

**How to execute**: Follow [code-quality-validation.md](references/code-quality-validation.md) steps 1–4 in order.

**Validation gate**: All checks must pass (max 3 fix-and-rerun cycles).

**Final Steps**:
- Output: `Feature was implemented successfully.`

## Examples

### Example 1: Feature from requirements + OpenAPI spec

**User says**: "Implement the user management endpoints from this OpenAPI spec. Requirements: CRUD operations for users with email uniqueness, role-based access, and pagination."

**Actions**:
1. Task 1: Read requirements, read OpenAPI spec, read PROJECT_SPEC.MD, scan codebase, design API contract and architecture, write design document, get user approval
2. Task 2: Implement migrations, User entity, DTOs, UserRepository, UserService, GlobalExceptionHandler, UserController, SecurityConfig updates, tests
3. Task 3: Spawn quality enhancer to refactor against rules
4. Task 4: Run compile, test, lint

**Result**: Complete user management feature with all layers, tests, and validated code quality.

### Example 2: Feature from requirements only

**User says**: "Add a payment processing service that integrates with Stripe via RestClient."

**Actions**:
1. Task 1: Derive scope from requirements, identify external API integration needs, design architecture
2. Task 2: Implement PaymentService, StripeClient (RestClient), DTOs, controller, resilience (retry/circuit breaker), tests with WireMock
3. Task 3–4: Quality review, code validation

**Result**: Complete payment feature following project conventions.

## Troubleshooting

### PROJECT_SPEC.MD missing
**Error**: No PROJECT_SPEC.MD found in project root.
**Solution**: STOP and ask the user to run the `be-project-analyzer` skill first. Do not proceed without PROJECT_SPEC.MD — it defines the project's architecture style, build tool, database, and conventions that this skill depends on.

### Build tool not found
**Error**: Neither `pom.xml` nor `build.gradle(.kts)` found.
**Solution**: STOP and ask the user to provide the project with a valid build configuration. Do not proceed without it.

### Sub-agent fails to complete
**Error**: Quality enhancer or API validator sub-agent returns errors or does not complete.
**Solution**: Review error output, apply manual fixes, retry (max 3 attempts). After 3 failures, present issues to user for decision.

### Code quality checks fail repeatedly
**Error**: Compile, test, or lint fail after 3 fix cycles.
**Solution**: Present remaining issues to user. Output list of failures and ask: fix manually, accept as-is, or adjust scope.

### Spring Boot version compatibility
**Warning**: Feature requires a Spring Boot version newer than the project uses.
**Solution**: Use the documented fallback for the detected version (e.g., `@MockBean` instead of `@MockitoBean` on Boot < 3.4, `RestTemplate` instead of `RestClient` on Boot < 3.2). Document the version constraint in the design document.

## Error Handling

- **Missing prerequisites**: Step 0 of Task 1 checks for build tool, dependencies, PROJECT_SPEC.MD, and creates .sdlc-cgen directories. If PROJECT_SPEC.MD is missing, the workflow stops and directs the user to run be-project-analyzer first.
- **Missing design sections**: Step 7 of Task 1 validates the design document has all required sections before implementation begins.
- **User approval**: The design document requires explicit user approval before Task 2. Package installation, scope decisions, and unresolvable issues always require explicit user approval via AskUserQuestion.
- **Task failures**: Every task has a validation gate with a maximum retry count. If a task cannot pass after retries, the workflow stops and escalates to the user — it never silently continues.
- **Ambiguous requirements**: When requirements are ambiguous or conflicting, the workflow stops and asks the user rather than assuming.

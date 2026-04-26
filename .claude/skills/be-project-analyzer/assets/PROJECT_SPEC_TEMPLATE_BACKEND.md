# Backend Project Specification

**Project Directory:** `{{PROJECT_PATH}}`
**Analysis Date:** `{{ANALYSIS_DATE}}`

---

## 1. Runtime & Platform

**Primary Language:** {{PRIMARY_LANGUAGE}}
**Runtime/SDK Version:** {{RUNTIME_VERSION}}
**Build Tool:** {{BUILD_TOOL}}
**Package Manager:** {{PACKAGE_MANAGER}}

### Entry Point(s)
{{ENTRY_POINTS}}

---

## 2. Main Framework

**Framework:** {{MAIN_FRAMEWORK}}
**Version:** {{FRAMEWORK_VERSION}}

### Framework Configuration
{{FRAMEWORK_CONFIG}}

---

## 3. API Surface

**API Style:** {{API_STYLE}}  <!-- REST / GraphQL / gRPC / Mixed / Event-driven -->
**Public Port(s):** {{SERVICE_PORTS}}
**Base Path(s):** {{BASE_PATHS}}

### API Documentation
{{API_DOCS}}  <!-- OpenAPI/Swagger/GraphQL schema/proto and locations -->

### Request/Response Validation
{{VALIDATION}}

---

## 4. Persistence

**Database(s):** {{DATABASES}}
**Data Access/ORM:** {{ORM_DATA_LAYER}}

### Migrations
{{MIGRATIONS}}

### Caching
{{CACHING}}

---

## 5. Messaging & Async Processing

**Messaging/Brokers:** {{MESSAGING}}
**Background Jobs/Schedulers:** {{JOBS_SCHEDULERS}}

### Integration Notes
{{INTEGRATIONS}}

---

## 6. Security

**Authentication/Authorization:** {{AUTHN_AUTHZ}}

### Security Configuration Notes
{{SECURITY_NOTES}}  <!-- CORS/CSRF/headers/secrets handling -->

---

## 7. Observability & Operations

### Logging
{{LOGGING}}

### Metrics
{{METRICS}}

### Tracing
{{TRACING}}

### Health Checks
{{HEALTHCHECKS}}

---

## 8. Testing Tools

### Unit Testing
- **Framework:** {{UNIT_TEST_FRAMEWORK}}
- **Version:** {{UNIT_TEST_VERSION}}
- **Configuration:** {{UNIT_TEST_CONFIG}}

### Integration Testing
{{INTEGRATION_TESTING}}  <!-- Testcontainers/WireMock/etc. -->

### Contract / API Testing
{{CONTRACT_TESTING}}

### Coverage
{{COVERAGE_TOOL}}

---

## 9. Code Quality Tools

### Linting
- **Linter:** {{LINTER}}
- **Version:** {{LINTER_VERSION}}
- **Configuration:** {{LINTER_CONFIG}}

### Formatting
- **Formatter:** {{FORMATTER}}
- **Version:** {{FORMATTER_VERSION}}
- **Configuration:** {{FORMATTER_CONFIG}}

### Static Analysis
{{STATIC_ANALYSIS}}  <!-- SonarQube/analyzers/etc. -->

---

## 10. Build, Packaging & Deployment

### Build Configuration
{{BUILD_CONFIG}}

### Containerization
{{CONTAINERIZATION}}  <!-- Dockerfile/compose/services -->

### Kubernetes / Helm
{{K8S_DEPLOYMENT}}

### CI/CD
{{CI_CD}}

### Environment Configuration
{{ENV_CONFIG}}  <!-- env vars, profiles, secrets -->

---

## 11. Development Experience

### Local Development Commands
{{RUN_COMMANDS}}

### Developer Tools
{{DEV_EXPERIENCE_TOOLS}}

### Git Hooks & Automation
{{GIT_HOOKS}}

---

## 12. Project Structure

```
{{PROJECT_STRUCTURE}}
```

---

## 13. Dependencies Summary

### Production Dependencies
{{PROD_DEPS_COUNT}} total dependencies

Key dependencies:
{{KEY_PROD_DEPS}}

### Development/Test Dependencies
{{DEV_DEPS_COUNT}} total dependencies

Key dependencies:
{{KEY_DEV_DEPS}}

---

## 14. Notable Patterns & Conventions

{{PATTERNS_AND_CONVENTIONS}}

---

---
name: be-project-analyzer
description: Analyze backend/server projects to generate comprehensive PROJECT_SPEC.MD documentation detailing runtime/platform, frameworks, build tools, testing, quality tools, API style (REST/GraphQL/gRPC), persistence, messaging, observability, deployment/containerization, and development setup. Use when the user requests to (1) analyze a backend project structure, (2) generate PROJECT_SPEC.MD file, (3) document backend tech stack, (4) understand what technologies a server application uses, or (5) create technical documentation for a backend codebase.
---

# Backend Project Analyzer

Analyze a backend project directory to create comprehensive `PROJECT_SPEC.MD` documentation covering the complete runtime/platform, frameworks, tools, configs, and operational setup.

**CRITICAL STRICT RULE**: **If `PROJECT_SPEC.MD` file exist in project root directory DO NOT PROCEED STOP EXECUTION**

## Workflow

### Step 1: Identify Project Root

**CRITICAL STRICT RULE**: **If `PROJECT_SPEC.MD` file exist in project root directory DO NOT PROCEED STOP EXECUTION**

Determine the backend project root directory:
- User provides explicit path in their request
- Current working directory looks like a repo root (e.g., `.git/`, `README.md`, build files present)
- Ask user for project path if ambiguous

Backend roots often contain one or more of:
- Python: `pyproject.toml`, `requirements.txt`, `Pipfile`
- Node.js: `package.json` (server)
- Java/Kotlin: `pom.xml`, `build.gradle`, `settings.gradle`
- .NET: `*.csproj`, `*.sln`, `global.json`
- Go: `go.mod`
- Ruby: `Gemfile`
- PHP: `composer.json`

### Step 2: Read Core Configuration Files

Read these files from the project root (and common subfolders) to gather tech stack information.

#### Required (read what exists; prioritize strongest signal)
**Build/Dependency manifests:**
- Node.js: `package.json`
- Python: `pyproject.toml`, `requirements.txt`, `requirements/*.txt`, `Pipfile`, `poetry.lock`, `uv.lock`, `pdm.lock`
- Java/Kotlin: `pom.xml`, `build.gradle`, `build.gradle.kts`, `settings.gradle*`, `gradle.properties`
- .NET: `*.sln`, `*.csproj`, `Directory.Build.props`, `Directory.Packages.props`, `global.json`, `NuGet.config`
- Go: `go.mod`, `go.sum`
- Ruby: `Gemfile`, `Gemfile.lock`
- PHP: `composer.json`, `composer.lock`

#### Application configuration (read available)
- Node: `.env*`, `config/*`, `src/config/*`
- Python: `.env*`, `settings.py`, `config.py`, `src/*/settings.py`
- Spring Boot: `application.yml|yaml|properties`, `bootstrap.yml`, `src/main/resources/*`
- .NET: `appsettings.json`, `appsettings.*.json`
- Go: `config/*`, `.env*`, `cmd/*/main.go` (for wiring)
- General: `conf/*`, `etc/*`

#### API and schema docs (if present)
- OpenAPI/Swagger: `openapi.yaml|yml|json`, `swagger.yaml|json`, `docs/openapi*`
- GraphQL: `schema.graphql`, `*.graphql`
- gRPC/Protobuf: `*.proto`

#### Testing / quality / formatting configs (read available)
- Node: `.eslintrc*`, `eslint.config.*`, `.prettierrc*`, `jest.config.*`, `vitest.config.*`
- Python: `pytest.ini`, `tox.ini`, `.flake8`, `ruff.toml`, `mypy.ini`, `.pre-commit-config.yaml`
- Java: `checkstyle.xml`, `spotbugs*`, `pmd*`, `jacoco*`, `sonar-project.properties`
- .NET: `.editorconfig`, `stylecop.json`, `Directory.Build.props`, `*.runsettings`
- Go: `.golangci.yml`, `golangci-lint.yml`
- General: `Makefile`, `Taskfile.yml`

#### Packaging / deployment / runtime
- Containers: `Dockerfile*`, `docker-compose.yml|yaml`
- Kubernetes: `k8s/*`, `manifests/*`, `helm/*`, `charts/*`
- CI: `.github/workflows/*`, `.gitlab-ci.yml`, `azure-pipelines.yml`, `Jenkinsfile`
- Serverless/IaC: `serverless.yml`, `terraform/*.tf`, `pulumi*`

#### Package manager detection
- Node: `package-lock.json` / `yarn.lock` / `pnpm-lock.yaml` / `bun.lockb`
- Python: `poetry.lock`, `Pipfile.lock`, `uv.lock`, `pdm.lock`

### Step 3: Analyze Tech Stack

Use `references/tech_detection_guide_backend.md` to identify:

1. **Language / Runtime**
   - Java/Kotlin (JDK target), .NET (SDK/TFM), Node.js (engine), Python, Go, Ruby, PHP

2. **Main Backend Framework**
   - Java: Spring Boot / Micronaut / Quarkus / Jakarta EE
   - .NET: ASP.NET Core
   - Node: Express / NestJS / Fastify / Koa / Hapi
   - Python: Django / FastAPI / Flask
   - Go: Gin / Echo / Fiber / net/http
   - Ruby: Rails / Sinatra
   - PHP: Laravel / Symfony

3. **API Style**
   - REST, GraphQL, gRPC, messaging-driven
   - API docs generation (OpenAPI/Swagger, GraphQL schema, proto)

4. **Build / Tooling**
   - Maven/Gradle, dotnet CLI/MSBuild, npm/yarn/pnpm, pip/poetry/uv, go tooling, bundlers if applicable

5. **Persistence**
   - DB type hints (PostgreSQL/MySQL/MSSQL/Oracle/Mongo/etc.)
   - ORM/data layer (Hibernate/JPA, EF Core, Prisma/TypeORM/Sequelize, SQLAlchemy/Django ORM, GORM)
   - Migrations (Flyway/Liquibase/Alembic/EF migrations/Prisma migrations)

6. **Messaging / Integration**
   - Kafka/RabbitMQ/SQS/PubSub/NATS, eventing libraries

7. **Security**
   - AuthN/AuthZ (JWT/OAuth2/OIDC), framework security modules

8. **Observability**
   - Logging, metrics, tracing (OpenTelemetry, Prometheus, etc.)
   - Health checks

9. **Testing**
   - Unit/integration frameworks and tooling

10. **Quality Tools**
   - Linters/formatters/static analysis/coverage tools

For each category:
- Extract tool names and versions from manifests/locks
- Note configuration details from relevant config files
- Prefer evidence from config/build files; avoid guessing

### Step 4: Analyze Project Structure

Examine the directory structure to identify:
- Entry points (e.g., `...Application.java`, `Program.cs`, `cmd/*/main.go`, `main.py`, `server.js`)
- Monolith vs multi-module vs microservices (and service folders)
- API layer (controllers/routes/handlers)
- Domain/business layer
- Data/persistence layer
- Tests layout (`src/test`, `tests/`, etc.)
- Deployment manifests (Docker/K8s/Helm)

Generate a simple tree representation of key directories (limit depth to 2–3 levels).

### Step 5: Generate PROJECT_SPEC.MD

Create `PROJECT_SPEC.MD` in the project root directory using the template from:
- `assets/PROJECT_SPEC_TEMPLATE_BACKEND.md`

**CRITICAL STRICT RULE**: **If `PROJECT_SPEC.MD` file exist in project root directory DO NOT PROCEED STOP EXECUTION**

Replace template placeholders with analyzed data.
Use "Not detected" / "None configured" for missing tools.
Include versions where available.

### Step 6: Confirm Completion

After generating `PROJECT_SPEC.MD`, inform the user:
- File location (project root)
- Summary of key findings (runtime, framework, API style, DB/messaging, testing)
- Notable configurations or patterns discovered

## Resources

### references/tech_detection_guide_backend.md
Reference for identifying backend technologies from manifests and configuration files.

### assets/PROJECT_SPEC_TEMPLATE_BACKEND.md
Markdown template for the `PROJECT_SPEC.MD` output file for backend projects.

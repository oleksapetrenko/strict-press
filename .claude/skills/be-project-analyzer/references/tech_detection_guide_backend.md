# Backend Tech Stack Detection Guide

This guide helps identify technologies used in a backend/server project by analyzing build manifests, dependency locks, and configuration files.

---

## 1. Language & Runtime Detection

### Java / Kotlin
**Manifests:** `pom.xml`, `build.gradle`, `build.gradle.kts`
- **Spring Boot:** `org.springframework.boot:spring-boot-starter-*` (Maven) or `org.springframework.boot` plugin (Gradle)
- **JDK target:** `maven-compiler-plugin`, `java { toolchain { languageVersion = ... } }`, `sourceCompatibility`/`targetCompatibility`
- **Common config:** `src/main/resources/application.yml|properties`

### .NET (C# / F#)
**Manifests:** `*.csproj`, `*.sln`, `global.json`
- **ASP.NET Core:** `Microsoft.AspNetCore.*`
- **Target framework (TFM):** `<TargetFramework>netX.Y</TargetFramework>` / `<TargetFrameworks>...`
- **SDK version:** `global.json`
- **Common config:** `appsettings.json`, `appsettings.*.json`

### Node.js
**Manifests:** `package.json`
- **Node version:** `engines.node` in `package.json` or `.nvmrc`
- **Lock files:** `package-lock.json` (npm), `yarn.lock`, `pnpm-lock.yaml`, `bun.lockb`

### Python
**Manifests:** `pyproject.toml`, `requirements.txt`, `Pipfile`
- **Python version:** `requires-python` (PEP 621) in `pyproject.toml`, `Pipfile` `python_version`
- **Managers:** Poetry (`poetry.lock`), Pipenv (`Pipfile.lock`), uv (`uv.lock`), PDM (`pdm.lock`)

### Go
**Manifests:** `go.mod`, `go.sum`
- **Go version:** `go X.Y` in `go.mod`

### Ruby
**Manifests:** `Gemfile`, `Gemfile.lock`
- **Ruby version:** `.ruby-version` or Gemfile `ruby "X.Y.Z"`

### PHP
**Manifests:** `composer.json`, `composer.lock`
- **PHP version:** `require.php` in composer.json

---

## 2. Framework Detection

### Java
**Spring Boot**
- **Deps/plugins:** `spring-boot-starter-web`, `spring-boot-starter-webflux`, `spring-boot-starter-security`, `spring-boot-starter-data-jpa`
- **Config:** `application.yml|properties`
- **Indicators:** `@SpringBootApplication`, `SpringApplication.run(...)`

**Quarkus**
- **Deps:** `io.quarkus:*`
- **Indicators:** `quarkus.*` configs, `@Path` resources

**Micronaut**
- **Deps:** `io.micronaut:*`
- **Indicators:** `micronaut.*` configs, `@Controller`

### .NET
**ASP.NET Core**
- **Deps:** `Microsoft.AspNetCore.App`, `Microsoft.AspNetCore.Mvc`, `Minimal APIs`
- **Indicators:** `Program.cs` with `WebApplication.CreateBuilder(...)`

### Node.js
**Express**
- **Deps:** `express`
- **Indicators:** `app.get(...)`, `app.use(...)`

**NestJS**
- **Deps:** `@nestjs/core`, `@nestjs/common`
- **Indicators:** `@Module`, `NestFactory.create(...)`

**Fastify**
- **Deps:** `fastify`
- **Indicators:** `fastify.get(...)`, `fastify.register(...)`

### Python
**Django**
- **Deps:** `Django`
- **Indicators:** `manage.py`, `settings.py`, `urls.py`

**FastAPI**
- **Deps:** `fastapi`, `starlette`, `uvicorn`
- **Indicators:** `FastAPI()` app, `@app.get(...)`

**Flask**
- **Deps:** `flask`
- **Indicators:** `Flask(__name__)`, `@app.route(...)`

### Go
**Gin**
- **Deps:** `github.com/gin-gonic/gin`
- **Indicators:** `gin.Default()`

**Echo**
- **Deps:** `github.com/labstack/echo/v4`
- **Indicators:** `echo.New()`

**Fiber**
- **Deps:** `github.com/gofiber/fiber/v2`
- **Indicators:** `fiber.New()`

### Ruby
**Rails**
- **Deps:** `rails`
- **Indicators:** `config/routes.rb`, `app/controllers`

**Sinatra**
- **Deps:** `sinatra`
- **Indicators:** `get '/' do ... end`

### PHP
**Laravel**
- **Deps:** `laravel/framework`
- **Indicators:** `artisan`, `routes/web.php`, `routes/api.php`

**Symfony**
- **Deps:** `symfony/framework-bundle`
- **Indicators:** `bin/console`, `config/packages`

---

## 3. API Style & Schemas

### REST (OpenAPI/Swagger)
- **Files:** `openapi.yaml|yml|json`, `swagger.yaml|json`
- **Java:** `springdoc-openapi*`, `io.swagger*`
- **.NET:** `Swashbuckle.AspNetCore`, `NSwag.AspNetCore`
- **Node:** `swagger-ui-express`, `@nestjs/swagger`
- **Python:** `fastapi` auto docs, `drf-yasg`, `django-rest-swagger`

### GraphQL
- **Files:** `schema.graphql`, `*.graphql`
- **Node:** `apollo-server`, `@nestjs/graphql`, `graphql`
- **Java:** `graphql-java`, `spring-graphql`
- **Python:** `graphene`, `strawberry-graphql`
- **.NET:** `HotChocolate`, `GraphQL.NET`

### gRPC
- **Files:** `*.proto`
- **Java:** `io.grpc:*`
- **Go:** `google.golang.org/grpc`
- **.NET:** `Grpc.AspNetCore`
- **Node:** `@grpc/grpc-js`
- **Python:** `grpcio`

---

## 4. Persistence & Migrations

### Relational DB Drivers
- **PostgreSQL:** `org.postgresql:postgresql`, `Npgsql`, `pg`, `psycopg`, `github.com/jackc/pgx`, `pdo_pgsql`
- **MySQL/MariaDB:** `mysql:mysql-connector-java`, `MySqlConnector`, `mysql2`, `PyMySQL`, `go-sql-driver/mysql`, `pdo_mysql`
- **MS SQL:** `mssql-jdbc`, `Microsoft.Data.SqlClient`, `mssql`, `pyodbc`
- **SQLite:** `sqlite-jdbc`, `Microsoft.Data.Sqlite`, `sqlite3`

### ORMs / Data Layers
- **Java:** JPA/Hibernate (`hibernate-core`, `spring-boot-starter-data-jpa`)
- **.NET:** EF Core (`Microsoft.EntityFrameworkCore.*`)
- **Node:** Prisma (`prisma`), TypeORM (`typeorm`), Sequelize (`sequelize`), Mongoose (`mongoose`)
- **Python:** SQLAlchemy (`sqlalchemy`), Django ORM (Django), Tortoise ORM (`tortoise-orm`)
- **Go:** GORM (`gorm.io/gorm`)

### Migrations
- **Java:** Flyway (`org.flywaydb:flyway-*`), Liquibase (`liquibase-core`)
- **.NET:** EF migrations (design/runtime packages)
- **Node:** Prisma migrations, Knex (`knex`), Sequelize migrations
- **Python:** Alembic (`alembic`), Django migrations
- **Go:** golang-migrate (`github.com/golang-migrate/migrate`)

---

## 5. Messaging / Streaming / Async

### Brokers / Queues
- **Kafka:** `org.apache.kafka`, `confluent-kafka`, `kafkajs`, `segmentio/kafka-go`
- **RabbitMQ/AMQP:** `com.rabbitmq`, `RabbitMQ.Client`, `amqplib`
- **SQS:** `aws-sdk` / `@aws-sdk/client-sqs`, AWS SDKs
- **Pub/Sub:** GCP Pub/Sub clients, Azure Service Bus libs
- **NATS:** `nats.go`, `nats`

### Job Processing / Scheduling
- **Java:** Quartz (`org.quartz-scheduler`), Spring `@Scheduled`
- **.NET:** Hangfire, Quartz.NET
- **Node:** Bull/BullMQ (`bull`, `bullmq`), Agenda (`agenda`)
- **Python:** Celery (`celery`), RQ (`rq`), APScheduler (`apscheduler`)

---

## 6. Security

### JWT / OAuth2 / OIDC
- **Java:** Spring Security (`spring-boot-starter-security`), `spring-security-oauth2-*`
- **.NET:** `Microsoft.AspNetCore.Authentication.JwtBearer`, `Microsoft.Identity.Web`
- **Node:** Passport (`passport`, `passport-jwt`), `jsonwebtoken`, `@auth0/*`
- **Python:** `python-jose`, `PyJWT`, Django REST Framework auth packages
- **Go:** `golang-jwt/jwt`, `oauth2`

### Secrets & Config
- `.env*`, Vault/KMS client libs, Kubernetes secrets references, cloud SDK usage

---

## 7. Observability

### Logging
- **Java:** Logback, Log4j2, SLF4J
- **.NET:** Serilog, NLog, ILogger
- **Node:** Winston, Pino
- **Python:** stdlib logging, structlog, loguru
- **Go:** zap, logrus

### Metrics / Tracing
- **OpenTelemetry:** `opentelemetry-*` (all ecosystems)
- **Prometheus:** Micrometer Prometheus registry, `prom-client`, `prometheus_client_golang`, `prometheus_client`
- **Tracing backends:** Jaeger/Zipkin exporters

### Health checks
- Spring Boot Actuator, ASP.NET HealthChecks, `/health` endpoints, liveness/readiness probes

---

## 8. Testing

### Java
- JUnit 5, TestNG; Spring Boot Test; Testcontainers; WireMock

### .NET
- xUnit, NUnit, MSTest; WebApplicationFactory; Testcontainers for .NET

### Node.js
- Jest, Vitest, Mocha; Supertest; Pact (contract testing)

### Python
- pytest, unittest; httpx test client; pytest-django

### Go
- `go test`, Testify, Ginkgo; httptest

---

## 9. Code Quality / Formatting

- **Java:** Checkstyle, SpotBugs, PMD; formatter plugins; Sonar
- **.NET:** analyzers, dotnet format, StyleCop; Sonar
- **Node:** ESLint, Prettier, TypeScript; Sonar
- **Python:** Ruff/Flake8, Black, isort, mypy; bandit
- **Go:** golangci-lint, gofmt, govet, staticcheck

---

## 10. Configuration Files to Check (quick list)

1. Build manifests (`pom.xml`, `build.gradle*`, `*.csproj`, `package.json`, `pyproject.toml`, `go.mod`, etc.)
2. App config (`application.*`, `appsettings*.json`, `.env*`)
3. API schemas (`openapi.*`, `schema.graphql`, `*.proto`)
4. Container/deploy (`Dockerfile*`, `docker-compose.*`, `k8s/*`, `helm/*`)
5. CI pipelines (`.github/workflows/*`, `.gitlab-ci.yml`, `azure-pipelines.yml`, `Jenkinsfile`)
6. Lint/format/test configs (ecosystem-specific)

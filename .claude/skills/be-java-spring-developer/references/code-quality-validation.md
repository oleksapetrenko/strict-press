# Task 4 — Code Quality Validation: Execution Steps

Strict step-by-step procedure for Task 4. Execute in order. Do not skip steps.

---

## Step 1: Collect Changed Files

- Identify all files created or modified during implementation (Task 2)
- Create a list of file paths relative to project root
- Include entity, DTO, repository, service, controller, exception, configuration, migration, and test files

## Step 2: Infer Commands

Read `pom.xml` or `build.gradle(.kts)` to determine the build tool and available plugins:

- **Compile**: Use `./mvnw compile` or `./gradlew compileJava` — verify zero compilation errors
- **Test**: Use `./mvnw test` or `./gradlew test` — verify all tests pass
- **Lint/Format**: Use `./mvnw checkstyle:check` or `./gradlew checkstyleMain` if Checkstyle is configured; run SpotBugs/PMD if configured
- **Migration check**: If database was touched, verify migration runs cleanly (compilation + test covers this with Testcontainers)
- Only include commands for tools actually configured in the build file

## Step 3: Run Quality Checks

- Execute compile, test, and lint commands in order
- Do NOT run `bootRun`, `spring-boot:run`, or any application startup commands

## Step 4: Process Results

- **All checks pass**: Output `Feature code quality validation passed.`
- **Issues found**:
  1. Fix issues in the changed files.
  2. Re-run all checks.
  3. Repeat until all checks pass — maximum 3 fix-and-rerun cycles.
  4. If issues persist after 3 cycles: present remaining issues to the user. Output: `Code quality validation failed after 3 attempts. [X] issues remain. [List issues]. User decision required: fix manually, accept as-is, or adjust scope.`
  5. Do NOT proceed until all checks pass or user explicitly approves.

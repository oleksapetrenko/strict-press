---
name: be-api-validator
description: Run Schemathesis contract tests against a running API from an OpenAPI spec. Produces CI artifacts (JUnit XML, HAR, logs) and a structured validation report. Use when user says "run contract tests", "validate API against spec", "run schemathesis", "API contract validation", or needs a CI gate checking implementation vs OpenAPI spec. Works with any tech stack (Node, Python, etc.).
---

# API Contract Testing

Run **Schemathesis** against an API implementation from an **OpenAPI** specification and produce **repeatable artifacts** for CI and reporting.

## When to use

- You have an OpenAPI 3.x spec and want automated contract coverage
- You want a CI gate validating implementation vs spec
- You want reproducible bug reports with reproducers and artifacts

## When NOT to use

- Unit or integration test execution (use the project's test runner)
- Static code analysis or linting
- Manual QA or exploratory testing
- Fixing issues (this skill only reports them)

## Preconditions

- The API under test is **running and reachable** (any stack: Node, Python, etc.)
- You have the schema as:
  - URL to `openapi.json|yaml`, OR
  - local `openapi.yaml|json` file + a base URL
- Auth details (if protected)

---

## Step 0 — Ensure API is running

This skill does not prescribe *how* to start the API (stack-specific). It requires:
- `BASE_URL` points to a reachable environment
- optional health check succeeds

```bash
curl -sS -o /dev/null -w "%{http_code}\n" "$BASE_URL/health" || true
```

---

## Step 1 — Create a run directory (required)

```bash
DATE=$(date "+%Y_%m_%d_%H_%M_%S")
REPORT_DIR="schemathesis_run_reports/${DATE}"
mkdir -p "$REPORT_DIR"
echo "$(pwd)/$REPORT_DIR" > .current_dir
```

Artifacts will be stored in `$REPORT_DIR`:
- `junit.xml`
- `cassette.har`
- `schemathesis.log`

---

## Step 2 — Choose execution mode

### A) Preferred: `uvx` (no install)
```bash
uvx schemathesis --version
```

### B) Virtualenv install (fallback)
```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -U pip
python -m pip install schemathesis
schemathesis --version
```

---

## Step 3 — Run Schemathesis (baseline + artifacts)

### Schema is a URL
```bash
uvx schemathesis run "https://api.example.com/openapi.json" \
  --report junit --report-junit-path "$REPORT_DIR/junit.xml" \
  --report-har-path "$REPORT_DIR/cassette.har" \
  2>&1 | tee "$REPORT_DIR/schemathesis.log"
```

### Schema is a file (needs base URL)
```bash
uvx schemathesis run "openapi.yaml" --url "$BASE_URL" \
  --report junit --report-junit-path "$REPORT_DIR/junit.xml" \
  --report-har-path "$REPORT_DIR/cassette.har" \
  2>&1 | tee "$REPORT_DIR/schemathesis.log"
```

### Auth header

Pass auth via `--header` with an env var — **never inline tokens** in the command:
```bash
uvx schemathesis run "openapi.yaml" --url "$BASE_URL" \
  --header "Authorization: Bearer $TOKEN" \
  --report junit --report-junit-path "$REPORT_DIR/junit.xml" \
  --report-har-path "$REPORT_DIR/cassette.har" \
  2>&1 | tee "$REPORT_DIR/schemathesis.log"
```

**Secret handling**: always store tokens in env vars (`$TOKEN`), never hardcode them in commands or config files committed to version control. Schemathesis has output sanitization enabled by default (`output.sanitization.enabled = true`) which obscures values matching sensitive markers like "token", "auth", "password" in CLI output. For stable auth config, prefer `schemathesis.toml` with `${VAR}` interpolation — see [configuration.md](references/configuration.md).

---

## Step 4 — Runtime profiles

For **PR (fast)** and **nightly (thorough)** profiles and available phases, see [runtime-profiles.md](references/runtime-profiles.md).

---

## Step 5 — Stable config via `schemathesis.toml`

For repeatable runs, prefer a `schemathesis.toml` config file over CLI flags. See [configuration.md](references/configuration.md) for the full format, env var substitution, auth strategies, and operation-specific overrides.

---

## Step 6 — Verify artifacts exist (required)

```bash
test -f "$REPORT_DIR/junit.xml"
test -f "$REPORT_DIR/cassette.har"
test -f "$REPORT_DIR/schemathesis.log"
```

---

## Step 7 — Generate validation report (required)

Generate a report using the [report template](assets/API-CONTRACT-VALIDATION-REPORT-TEMPLATE.md). For each failure, capture:

- Method + path + operationId (if present)
- Expected vs actual (status code, response schema, content-type/headers)
- Reproducer (include the reproduction snippet printed by Schemathesis)
- Attach all artifacts from `$REPORT_DIR`

Save the completed report to `$REPORT_DIR/VALIDATION-REPORT.md`.

---

## Troubleshooting

If Schemathesis fails to connect, parse the schema, or returns unexpected errors, see [troubleshooting.md](references/troubleshooting.md).

## References

- [runtime-profiles.md](references/runtime-profiles.md) — PR, nightly profiles and phase descriptions
- [configuration.md](references/configuration.md) — `schemathesis.toml` format, env vars, auth, operation overrides
- [troubleshooting.md](references/troubleshooting.md) — Common errors and fixes
- [API-CONTRACT-VALIDATION-REPORT-TEMPLATE.md](assets/API-CONTRACT-VALIDATION-REPORT-TEMPLATE.md) — Report template for Step 7

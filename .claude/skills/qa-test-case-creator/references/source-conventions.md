# Source Conventions — qa-test-case-creator

## Source Field Values

| Source value | When to use |
|-------------|-------------|
| `AC-X.Y` | Directly maps to an acceptance criterion |
| `AC-X.Y (inverse)` | Negative/failure path of a criterion |
| `AC-X.Y + AC-X.Z (interaction)` | Cross-AC interaction scenario |
| `AC-X.Y (behavior undefined)` | Element exists but behavior not specified |
| `Edge Case: [name]` | Explicit edge case not in AC |
| `Validation Strategy` | Input validation, format checks |
| `API Contract: [param]` | API enum/schema coverage test |
| `API Response: [METHOD /path] → [status]` | HTTP error response handling (401, 403, 404, 500, timeout) |
| `Request Payload: [trigger action] → [METHOD /path]` | Outgoing request body/params/headers assertion |
| `Table Column: [Column Name] — sort/filter/render` | Per-column sort, filter, or render state coverage |

---

## Test Data Placeholders

Use when concrete values are unknown:

| Field type | Placeholder |
|-----------|-------------|
| Email | `test@example.com` |
| Password | `Test123!` |
| Invalid value | `INVALID_[type]` (e.g. `INVALID_EMAIL`) |
| Empty | `(empty)` |
| Numeric boundary | `0`, `-1`, `MAX_INT` |
| UUID | `00000000-0000-0000-0000-000000000001` |

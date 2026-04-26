# Issue Schema

```json
{
  "summary": {
    "criticality": "critical" | "clean",
    "rulesTotal": 0,
    "rulesPassed": 0,
    "rulesFailed": 0,
    "filesValidated": 0
  },
  "issues": [
    {
      "rule": "Rule name",
      "file": "path/to/file.ts",
      "message": "Failure description"
    }
  ]
}
```

- **criticality**: `rulesFailed` > 0 → `"critical"`, else `"clean"`
- **issues**: rule (required), file (required), message (required)

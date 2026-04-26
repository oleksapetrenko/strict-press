# Issue Schema

Standard structure for validation issues and summary.

## JSON Output Schema

```json
{
  "summary": {
    "criticality": "critical" | "warning" | "clean",
    "total": 0,
    "blocking": 0,
    "nonBlocking": 0,
    "byCategory": {
      "build": 0,
      "types": 0,
      "lint": 0,
      "format": 0,
      "test": 0
    }
  },
  "issues": [
    {
      "category": "build" | "types" | "lint" | "format" | "test",
      "severity": "blocking" | "non-blocking",
      "file": "path/to/file.ts",
      "line": 42,
      "column": 10,
      "message": "Error description"
    }
  ]
}
```

## Issue Fields

- **category** (required): `build`, `types`, `lint`, `format`, `test`
- **severity** (required): `blocking` or `non-blocking`
- **file** (optional): File path relative to project root
- **line** (optional): Line number
- **column** (optional): Column number
- **message** (required): Error description. Do not include hints or recommendations.

## Processing Rules

1. **Conversion**: Convert collected issues to JSON format per schema above.
2. **Counts**: total, blocking, nonBlocking, byCategory (build, types, lint, format, test)
3. **Criticality**: blocking present → `"critical"`; only non-blocking → `"warning"`; none → `"clean"`
4. **Encoding**: Strict JSON only (no trailing commas, no comments)

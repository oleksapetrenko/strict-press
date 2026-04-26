# Issue Schema

Output: `{ summary, issues }`

## Summary

```json
{
  "summary": {
    "criticality": "critical" | "warning" | "clean",
    "total": 0,
    "blocking": 0,
    "nonBlocking": 0,
    "byCategory": {
      "dev-server": 0,
      "browser-console": 0,
      "route-navigation": 0,
      "elements": 0,
      "design-compliance": 0
    }
  }
}
```

## Issue

```json
{
  "category": "dev-server" | "browser-console" | "route-navigation" | "elements" | "design-compliance",
  "severity": "blocking" | "non-blocking",
  "message": "Error description",
  "route": "/path",
  "element": "Element identifier (design-compliance)",
  "attribute": "Attribute that differs (design-compliance)",
  "expected": "Value from Figma (design-compliance)",
  "actual": "Value in implementation (design-compliance)"
}
```

**Required**: `category`, `severity`, `message`. Include `route` when applicable. For `design-compliance`, include `element`, `attribute`, `expected`, `actual`.

## Category Mapping

- `dev-server` — Server failed to start
- `browser-console` — Console errors (blocking) or warnings (non-blocking)
- `route-navigation` — Page not rendered, 404, blank
- `elements` — Required elements missing
- `design-compliance` — Figma vs implementation mismatch

## Criticality

- **critical** — Any blocking issue
- **warning** — Only non-blocking issues
- **clean** — No issues

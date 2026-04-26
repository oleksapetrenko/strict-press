# Issue Schema

Standard structure for normalized issue reports used by issue-reporter.

## Normalized Issue

```json
{
  "id": "ISS-001",
  "title": "Brief issue title (max 120 chars)",
  "description": "Detailed description of the issue",
  "severity": "Critical | High | Medium | Low",
  "category": "Bug | Tech Debt | Potential Bug | Security | Performance",
  "location": "path/to/file.ts:42",
  "stepsToReproduce": "Steps to reproduce, or N/A for static findings",
  "expectedBehavior": "What should happen",
  "actualBehavior": "What actually happens",
  "recommendation": "Suggested fix approach",
  "source": "direct | scan"
}
```

## Required Fields

- **id** (assigned in normalize step): Sequential `ISS-NNN`
- **title** (required): Max 120 characters, descriptive
- **description** (required): Detailed explanation
- **severity** (required): Critical, High, Medium, or Low
- **category** (required): Bug, Tech Debt, Potential Bug, Security, or Performance
- **location** (required): File path with line number, or route for UI issues
- **stepsToReproduce** (required): May be "N/A" for static analysis findings
- **expectedBehavior** (required): What correct behavior looks like
- **actualBehavior** (required): What was observed
- **recommendation** (required): Actionable fix suggestion
- **source** (required): Where this issue was found

## Summary

```json
{
  "totalIssues": 0,
  "bySeverity": { "Critical": 0, "High": 0, "Medium": 0, "Low": 0 },
  "byCategory": { "Bug": 0, "Tech Debt": 0, "Potential Bug": 0, "Security": 0, "Performance": 0 },
  "bySource": { "direct": 0, "scan": 0 },
  "duplicatesRemoved": 0
}
```


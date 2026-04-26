# GitHub Issue Template

Use this template to format GitHub Issue body for creation via GitHub MCP `create_issue` tool.

## Body Format (Markdown)

```markdown
## Description

{description}

## Location

`{location}`

## Steps to Reproduce

{stepsToReproduce}

## Expected Behavior

{expectedBehavior}

## Actual Behavior

{actualBehavior}

## Recommendation

{recommendation}

---

```

## Label Mapping

Apply these labels when creating the issue:

| Severity | Label |
|---|---|
| Critical | `severity:critical` |
| High | `severity:high` |
| Medium | `severity:medium` |
| Low | `severity:low` |

| Category | Label |
|---|---|
| Bug | `bug` |
| Tech Debt | `tech-debt` |
| Potential Bug | `potential-bug` |
| Security | `security` |
| Performance | `performance` |

## MCP Tool Usage

Use the GitHub MCP `create_issue` tool with these parameters:

| Parameter | Value |
|-----------|-------|
| **owner** | Repository owner (e.g., `my-org`) |
| **repo** | Repository name (e.g., `my-project`) |
| **title** | `{title}` |
| **body** | Formatted body from template above |
| **labels** | `["{severity-label}", "{category-label}"]` |

## Grouping (Optional)

When user chooses to group by file, combine multiple issues for the same file into a single GitHub Issue:
- Title: `[{file}] {count} issues found`
- Body: List each issue as a section within the body
- Labels: Use the highest severity label from the group

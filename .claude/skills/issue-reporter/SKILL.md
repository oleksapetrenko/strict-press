---
name: issue-reporter
description: Report issues from direct descriptions or issue files. Generates standardized bug reports and delivers them as Jira tickets, GitHub Issues, or markdown report files. Use when user says "report issues", "create bug reports", "create a bug for X", "report this issue", "generate issue report", "track tech debt", or provides a file with issues. Also use when another skill delegates issue creation. Do NOT use for fixing issues, refactoring code, scanning codebases, or running validation checks.
allowed-tools: Read, Glob, Grep
metadata:
  version: 2.1
  category: reporting
  tags: [issues, bugs, tech-debt, reporting, jira, github, direct]
---

# Issue Reporter

Reports issues from two possible input modes: **direct** (user or another skill describes specific issues) or **file** (user provides a file containing issues). Normalizes all findings into a standardized bug report schema and delivers via user-chosen output channel: Jira ticket, GitHub Issue, or `.sdlc-cgen/reports/` markdown file.

**Scope**: This skill ONLY reports. It does NOT scan codebases for issues, fix issues, refactor code, or modify source files.

**ALWAYS** use AskUserQuestion when asking the user for clarification, missing information, or decisions — never ask in plain text only.

## Critical Rules

- **CRITICAL**: When this skill is invoked, you MUST immediately create a task (TODO) list.
- **CRITICAL**: ALWAYS use AskUserQuestion to ask the user which output mode they want (Jira / GitHub Issue / File).
- **CRITICAL**: Read [rules.md](references/rules.md) before starting. All rules are binding.
- **CRITICAL**: NEVER modify source code files. This skill is read-only.

## Workflow

**CRITICAL**: When this skill is invoked, you MUST immediately create a task (TODO) list. Task names below are the required tasks.

### Task 1 - CHECK DESTINATION

**Purpose**: Check which delivery-channel MCPs (Jira, GitHub) are available and show results to the user before any other work begins.

**How to execute**: Follow [check-destination.md](references/check-destination.md) steps 1–3 in order.

**Validation gate**: User must confirm continuation after seeing MCP availability.

**Next Step**: Proceed to Task 2 (PREPARE).

### Task 2 - PREPARE

**Purpose**: Determine operating mode (direct or file), gather inputs, and parse/structure issues.

**How to execute**: Follow [collect-input.md](references/collect-input.md) steps 1–5 in order.

**Validation gate**: At least one issue must be successfully parsed before proceeding.

**Next Step**: Proceed to Task 3 (NORMALIZE & REVIEW).

### Task 3 - NORMALIZE & REVIEW

**Purpose**: Convert all parsed issues into the standardized issue schema, deduplicate, sort, and present a summary table to the user.

**How to execute**: Follow [normalize-issues.md](references/normalize-issues.md) steps 1–4 in order.

**Validation gate**: At least one issue must exist to proceed. If zero issues found, report "No issues found" and stop.

**Next Step**: Proceed to Task 4 with the full normalized issue list.

### Task 4 - DELIVER

**Purpose**: Iteratively let the user select one issue at a time, choose where to deliver it, deliver it, then ask for the next issue. Repeat until the user is done or all issues are reported.

**How to execute**: Follow [deliver-output.md](references/deliver-output.md) steps 1–2 in order.

**Validation gate**: At least one issue must be delivered before marking complete. If user selects "Done reporting" without delivering any issues, report "No issues reported" and stop.

## Examples

### Example 1: Direct Issue from User

**User says**: "Create a bug: the 'middle name' field on the registration form is redundant — it's not in the Figma mockup, remove it"

**Actions**:
1. CHECK DESTINATION — verify MCP availability, user confirms to continue
2. PREPARE — direct mode, extract and structure the issue (title, description, severity, category, location, recommendation)
3. NORMALIZE & REVIEW — validate schema fields, show single-issue table for confirmation
4. DELIVER — user selects GitHub Issue as destination

**Result**: GitHub Issue created with full details, URL reported.

### Example 2: Issues from File

**User says**: "Here are the issues to report" (provides path to a file with a list of issues)

**Actions**:
1. CHECK DESTINATION — verify MCP availability, user confirms to continue
2. PREPARE — file mode, read the issue file, parse and structure each issue into normalized schema
3. NORMALIZE & REVIEW — deduplicate, sort, show issue table with all parsed issues
4. DELIVER — user picks issues one-by-one → Jira, GitHub, or Markdown

**Result**: Issues reported one-by-one to user-chosen destinations.

### Example 3: Direct Issue from Another Skill

**Another skill says**: "Report a bug: API endpoint /users/:id returns 500 when user ID contains special characters. Location: src/routes/users.ts:47"

**Actions**:
1. CHECK DESTINATION — verify MCP availability, user confirms to continue
2. PREPARE — direct mode, extract and structure the issue with all provided details
3. NORMALIZE & REVIEW — validate, fill defaults, show issue for confirmation
4. DELIVER — user selects destination

**Result**: Issue delivered to chosen destination with full context preserved.

## Troubleshooting

### Jira MCP not available

**Error**: No Jira MCP tools found when user selects Jira output.

**Cause**: Jira MCP server is not configured in the environment.

**Solution**: Fall back to formatted text output using the Jira ticket template. Inform user: "Jira MCP not available. Formatted tickets have been output for manual creation."

### GitHub MCP not available

**Error**: No GitHub MCP tools found when user selects GitHub Issue output.

**Cause**: GitHub MCP server is not configured in the environment.

**Solution**: Inform user: "GitHub MCP server is not configured. Please add a GitHub MCP server to your environment, then retry." Offer to switch to Markdown report as an alternative.


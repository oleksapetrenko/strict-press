# Task 3 — NORMALIZE & REVIEW: Execution Steps

Strict step-by-step procedure for Task 3. Execute in order. Do not skip steps.

---

## Step 1: Collect All Parsed Issues

1. Gather all parsed issues from Task 2 (PREPARE) into a single list
2. Verify each issue has all required fields per [issue-schema.md](issue-schema.md):
   - title (string, max 120 chars)
   - description (string, detailed)
   - severity: Critical | High | Medium | Low
   - category: Bug | Tech Debt | Potential Bug | Security | Performance
   - location (string — file:line or route)
   - stepsToReproduce (string — may be "N/A" for direct findings)
   - expectedBehavior (string)
   - actualBehavior (string)
   - recommendation (string)
   - source (string — "direct")
3. If any field is missing, fill with sensible defaults (e.g., "N/A" for stepsToReproduce on direct findings)

## Step 2: Deduplicate

1. Identify duplicates: issues with identical combination of (file + line + message)
2. When duplicates found:
   - Keep the higher-severity version
   - If same severity, keep the one with more complete fields
   - Increment duplicate counter
3. Record total duplicates removed for the summary

## Step 3: Sort and Summarize

1. Sort issues by:
   - Primary: severity (Critical → High → Medium → Low)
   - Secondary: category (Bug → Security → Performance → Potential Bug → Tech Debt)
   - Tertiary: file path (alphabetical)

2. Assign sequential issue IDs: `ISS-001`, `ISS-002`, etc.

3. Generate summary:
   - **totalIssues**: count after deduplication
   - **bySeverity**: Critical / High / Medium / Low counts
   - **byCategory**: Bug / Tech Debt / Potential Bug / Security / Performance counts
   - **bySource**: count per source (direct)
   - **duplicatesRemoved**: count of removed duplicates

4. If zero issues remain after deduplication: report "No issues found" to the user and stop — do not proceed further.

## Step 4: Present Issue Summary Table

Display a table to the user with all normalized issues:

| # | Issue ID | Type | Severity | File | Description |
|---|----------|------|----------|------|-------------|
| 1 | ISS-001 | Bug | Critical | src/auth/login.ts:42 | Missing null check on user token |
| 2 | ISS-002 | Potential Bug | High | src/api/handler.ts:15 | Empty catch block swallows errors |
| 3 | ISS-003 | Tech Debt | Medium | src/utils/parse.ts:88 | Unused variable 'tempResult' |
| ... | ... | ... | ... | ... | ... |

Rules:
- **#** — row number (for user reference when selecting issues)
- **Issue ID** — the assigned ID from normalization (ISS-001, ISS-002, etc.)
- **Type** — issue category: Bug, Potential Bug, Tech Debt, Security, Performance, Code Style, Other
- **Severity** — Critical / High / Medium / Low
- **File** — location (file:line)
- **Description** — the issue title, max ~80 chars (truncate with "..." if longer)
- Sort order: same as normalization (severity → category → file)
- Display **all** issues — do not truncate the table

**Next Step**: Proceed to Task 4 (DELIVER) with the full normalized issue list.

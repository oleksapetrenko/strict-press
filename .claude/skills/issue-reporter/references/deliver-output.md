# Task 4 — DELIVER: Execution Steps

Strict step-by-step procedure for Task 4. Execute in order. Do not skip steps.

**Input**: All normalized issues from Task 3, displayed to the user in Task 3's summary table.

**Flow**: Issues are reported one at a time. The user selects which issue to report and where to deliver it, then the issue is delivered. This repeats until the user chooses "Done reporting" or all issues have been reported.

---

## Step 1: Iterative Issue Reporting Loop

Repeat the following sub-steps until the user chooses "Done reporting" or all issues have been reported.

### Step 1.1: Ask Which Issue and Where

Use AskUserQuestion with **two questions** in a single call:

**Question 1** — Select an issue:
- **question**: "Which issue would you like to report?" (use "Which issue would you like to report next?" after the first iteration)
- **header**: "Issue"
- **multiSelect**: false
- **options**: Build dynamically from **remaining unreported** issues:

  **If ≤ 3 remaining issues** — one option per issue + "Done reporting":
  - **label**: `"#{row} {truncated title}"` (max ~50 chars)
  - **description**: `"{severity} | {type} | {file:line}"`
  - Last option: **label**: "Done reporting" — **description**: "Finish issue reporting and show summary"

  **If > 3 remaining issues** — top 3 by severity + "Done reporting":
  - Show the 3 highest-severity unreported issues (break ties by row number, ascending)
  - **label**: `"#{row} {truncated title}"` (max ~50 chars)
  - **description**: `"{severity} | {type} | {file:line}"`
  - Last option: **label**: "Done reporting" — **description**: "Finish issue reporting and show summary"
  - User can use **"Other"** to type a specific row number or issue ID (e.g., `5` or `ISS-005`) for issues not shown in the top 3

**Question 2** — Select delivery destination:
- **question**: "Where should this issue be delivered?"
- **header**: "Destination"
- **multiSelect**: false
- **options**:
  1. **Jira ticket** — "Create a Jira ticket (requires Jira MCP or manual creation)"
  2. **GitHub Issue** — "Create a GitHub Issue via GitHub MCP"
  3. **Markdown report** — "Append to .sdlc-cgen/reports/ISSUE-REPORT-[HASH].md"

Wait for user response. Do not proceed without an answer.

### Step 1.2: Handle "Done Reporting"

If the user selected "Done reporting" for Question 1:
- Skip Question 2's answer
- Proceed to Step 2 (Final Summary)

### Step 1.3: Resolve Selected Issue

1. Parse the user's answer to Question 1:
   - If they selected an option: extract the row number from the label
   - If they used "Other": parse the row number or issue ID
2. Look up the full issue details from the normalized list
3. If the issue ID/number is invalid: inform the user and loop back to Step 1.1

### Step 1.4: Deliver the Selected Issue

Based on the user's answer to Question 2, deliver the single issue:

**Jira ticket**:
1. Check if Jira MCP tools are available
2. If first Jira delivery in this session — ask for Jira project key, issue type preference, and optional assignee using AskUserQuestion. Cache these settings for subsequent Jira deliveries in the same session.
3. **Build the description** by reading [JIRA-TICKET-TEMPLATE.md](../assets/JIRA-TICKET-TEMPLATE.md) and following its format rules exactly:
   - **CRITICAL**: Use **Jira Wiki Markup** — NOT Markdown. Use `h2.` for headings, `*` for bold/lists, `{code}` for code blocks.
   - **CRITICAL**: The description MUST be a proper multi-line string with real newline characters separating sections. NEVER concatenate `\n` literal text — it will render as visible `\n` in Jira.
4. **If Jira MCP available**: Create ticket using MCP tool
   - **Summary**: `{title}`
   - **Description**: The multi-line Jira Wiki Markup string from step 3
   - **Priority**: Map Critical → Highest, High → High, Medium → Medium, Low → Low
   - **Labels**: `[{category}, auto-reported]`
5. **If Jira MCP NOT available**: Format using [JIRA-TICKET-TEMPLATE.md](../assets/JIRA-TICKET-TEMPLATE.md) and output to stdout. Inform user: "Jira MCP not available. Above is a formatted ticket for manual creation."
6. Report result (ticket key or formatted output)

**GitHub Issue**:
1. Check if GitHub MCP tools are available (look for a `create_issue` tool from a GitHub MCP server)
2. **If GitHub MCP NOT available**: **STOP** this delivery. Inform user: "GitHub MCP server is not configured. Please add a GitHub MCP server to your environment, then retry." Offer to switch to Markdown report instead.
3. If first GitHub delivery in this session:
   - Detect the current repository owner and name from the git remote URL (`git remote get-url origin`). Parse `owner/repo` from the URL.
   - Ask which repository using AskUserQuestion (default: detected owner/repo). Cache for subsequent GitHub deliveries in the same session.
4. Format body using [GITHUB-ISSUE-TEMPLATE.md](../assets/GITHUB-ISSUE-TEMPLATE.md)
5. Create the issue using the GitHub MCP `create_issue` tool:
   - **owner**: repository owner
   - **repo**: repository name
   - **title**: `{title}`
   - **body**: formatted body from template
   - **labels**: `["{severity-label}", "{category-label}"]`
   - Severity labels: `severity:critical`, `severity:high`, `severity:medium`, `severity:low`
   - Category labels: `bug`, `tech-debt`, `potential-bug`, `security`, `performance`
6. Report created issue URL from the MCP response

**Markdown report**:
1. If first markdown delivery in this session:
   - Generate hash: `openssl rand -hex 8`
   - Create directory: `mkdir -p .sdlc-cgen/reports/`
   - Create the report file `.sdlc-cgen/reports/ISSUE-REPORT-[HASH].md` with the header from [ISSUE-REPORT-TEMPLATE.md](../assets/ISSUE-REPORT-TEMPLATE.md)
   - Cache the file path for subsequent markdown deliveries in the same session
2. Append the issue to the existing report file using the per-issue section format from the template
3. Report: "Issue #{row} ({issue ID}) added to {file path}"

### Step 1.5: Confirm and Continue

1. Display a brief confirmation: "Issue #{row} ({issue ID}: {title}) delivered to {destination}"
2. Mark the issue as reported (exclude from future iterations)
3. Display remaining count: "{N} issues remaining"
4. If issues remain: loop back to **Step 1.1**
5. If no issues remain: proceed to **Step 2**

---

## Step 2: Final Summary

Output to the user:
- Total issues reported: N (out of M total found)
- Breakdown by delivery destination:
  - Jira: list of ticket keys (or count of manually formatted tickets)
  - GitHub: list of issue URLs
  - Markdown: file path with count of issues included
- Breakdown by severity of reported issues: Critical (X), High (X), Medium (X), Low (X)
- Issues skipped (not reported): N
- "Issue reporting complete."

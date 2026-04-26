# Task 1 — CHECK DESTINATION: Execution Steps

Strict step-by-step procedure for Task 1. Execute in order. Do not skip steps.

---

## Step 1: Check MCP Availability

Check which delivery-channel MCPs are available in the current environment.

1. **Check for Jira MCP**: Look for Jira MCP tools (e.g., a `create_issue` or `create_jira_issue` tool from a Jira MCP server). Record: available or unavailable.
2. **Check for GitHub MCP**: Look for GitHub MCP tools (e.g., a `create_issue` tool from a GitHub MCP server). Record: available or unavailable.

## Step 2: Display Results

Show the user a clear summary of delivery channel availability:

- List each MCP with its status (Available / Not configured)
- Note that **Markdown report** output is always available regardless of MCP status
- If Jira MCP is unavailable, note that Jira tickets can still be generated as formatted text for manual creation
- If GitHub MCP is unavailable, note that GitHub Issues cannot be created automatically

## Step 3: Ask User to Continue

Use AskUserQuestion:
- **question**: "MCP availability has been checked (see above). Would you like to continue with issue reporting?"
- **options**:
  1. **Yes, continue** — "Proceed with issue reporting using available delivery channels"
  2. **No, stop** — "Stop and configure MCPs first"
- If user selects "No, stop": **STOP** the workflow. Inform user to configure the needed MCP servers and retry.
- If user selects "Yes, continue": proceed to Task 2 (PREPARE).

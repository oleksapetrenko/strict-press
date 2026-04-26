# Jira Ticket Template

Use this template to format Jira ticket fields for each issue.

**CRITICAL**: Jira uses **Jira Wiki Markup** — NOT Markdown. Using Markdown (`##`, `-`, `**`) will produce unformatted, ugly tickets. You MUST use the Jira Wiki Markup syntax shown below.

## Field Mapping

| Issue Field | Jira Field |
|---|---|
| title | Summary |
| severity → Critical | Priority → Highest |
| severity → High | Priority → High |
| severity → Medium | Priority → Medium |
| severity → Low | Priority → Low |
| category → Bug/Security/Potential Bug | Issue Type → Bug |
| category → Tech Debt/Performance | Issue Type → Task |
| category | Labels (add as label) |
| — | Labels: add `auto-reported` |

## Description Format

**CRITICAL FORMAT RULES**:
- Use `h2.` for headings (NOT `##`)
- Use `*` for bold (NOT `**`)
- Use `*` for bullet lists (NOT `-`)
- Use `{code}...{code}` for code blocks (NOT triple backticks)
- The description MUST be a multi-line string with actual newline characters between sections
- NEVER construct the description by concatenating `\n` literals — use a real multi-line string

Build the description value as a multi-line string exactly matching this structure (replace `{placeholders}` with actual values):

```
h2. Description

{description}

h2. Location

{code}{location}{code}

h2. Steps to Reproduce

{stepsToReproduce}

h2. Expected Behavior

{expectedBehavior}

h2. Actual Behavior

{actualBehavior}

h2. Recommendation

{recommendation}

```

### Filled Example

Below is a concrete example of a properly formatted description. This is exactly how the `description` field value should look when passed to the Jira MCP tool:

```
h2. Description

The "Create container" button uses the wrong variant. It should use the Secondary variant to match the expected design specification.

h2. Location

{code}N/A{code}

h2. Steps to Reproduce

N/A

h2. Expected Behavior

The "Create container" button uses the Secondary variant.

h2. Actual Behavior

The "Create container" button uses a different variant (not Secondary).

h2. Recommendation

Change the button variant prop to Secondary.

```

## Usage

When Jira MCP is available, use these fields directly with the MCP tool. Pass the description as a multi-line string value — the MCP tool accepts newlines within string parameters.

When Jira MCP is not available, output the formatted ticket to stdout for manual creation.

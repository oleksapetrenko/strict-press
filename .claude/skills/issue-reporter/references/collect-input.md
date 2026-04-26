# Task 2 — PREPARE: Execution Steps

Strict step-by-step procedure for Task 2. Execute in order. Do not skip steps.

Combines input collection (determining mode, gathering inputs) with parsing (structuring issues from direct descriptions or files).

---

## Step 1: Determine Operating Mode

Infer operating mode from user's message and context:

- **Direct mode**: User or another skill explicitly describes one or more issues to report (e.g., "create a bug for X", "report this issue: …", "file a ticket for …")
- **File mode**: User provides or references a file containing issues (e.g., "here are the issues", "report the issues in this file", or provides a file path)

Inference rules:
- If user's message contains an explicit issue description (what's wrong, what to fix) → **direct** mode
- If user references or provides a file path containing issues → **file** mode
- If another skill invokes this skill with issue details → **direct** mode
- If ambiguous → ask via AskUserQuestion

## Step 2: Gather Inputs

**For direct mode:**
1. Extract issue descriptions from the user's message or the invoking skill's message
2. Note each distinct issue mentioned — a single message may contain multiple issues
3. For each issue, capture whatever details are provided: description, location, severity, recommendation

**For file mode:**
1. Confirm the file path exists and is readable
2. Identify file format: markdown, plain text, JSON, or CSV
3. If user mentions multiple files, confirm which to use via AskUserQuestion

**Validation**: At least one input source must be confirmed:
- Direct mode: at least one issue description must be captured
- File mode: file must exist and be readable
- If prerequisites fail: **STOP** and report to user with clear explanation of what's missing

## Step 3: Parse Direct Issue Descriptions (if direct mode)

For each issue described in the user's or invoking skill's message:

1. Extract the core problem statement — what is wrong or needs to change
2. Map to normalized schema fields using whatever details are provided:
   - **title**: Concise summary of the issue (max 120 chars). Synthesize from the description if not explicitly stated.
   - **description**: Full details as provided. Preserve the original wording. Add context if the user referenced specific UI mockups, specs, or requirements.
   - **category**: Infer from context:
     - UI mismatch with mockup/design → Bug
     - Redundant/unnecessary code or field → Tech Debt
     - Broken functionality → Bug
     - Security concern → Security
     - Slow or inefficient behavior → Performance
     - Uncertain if actually broken → Potential Bug
   - **severity**: Infer from context and urgency:
     - Blocking or broken core functionality → Critical
     - Visible user-facing issue → High
     - Non-critical mismatch or improvement → Medium
     - Minor / cosmetic → Low
     - If not inferrable → default to Medium
   - **location**: Extract file path, component name, route, or UI element if mentioned. Use "N/A" if not specified.
   - **stepsToReproduce**: Extract if described, otherwise "N/A"
   - **expectedBehavior**: Extract from context (e.g., "should match Figma mockup", "field should not exist")
   - **actualBehavior**: Extract from the problem description
   - **recommendation**: Extract if provided (e.g., "remove it", "fix the alignment"), otherwise synthesize a brief suggestion
   - **source**: `"direct"`

3. If the description is vague or missing critical details (no clear problem statement), use AskUserQuestion to clarify:
   - "What is the issue?" (if problem statement unclear)
   - "Where is this issue located?" (if no location context at all)
   - Do NOT ask for optional fields — fill with sensible defaults instead

## Step 4: Parse Issue File (if file mode)

Read the file and parse based on detected format:

**Markdown file:**
1. Look for issue blocks separated by headings (`##`, `###`, `-`, numbered lists)
2. Each block = one issue. Extract:
   - Heading or first line → title
   - Body text → description
   - Any severity/priority keywords → severity
   - File paths or component references → location
   - "Fix by" / "Recommendation" / "Should" statements → recommendation

**Plain text file:**
1. Split by blank lines or numbered/bulleted list items
2. Each block = one issue
3. First line of each block → title
4. Remaining lines → description
5. Infer severity, category, location from content

**JSON file:**
1. Parse as JSON. Accept these structures:
   - Array of objects: each object = one issue
   - Object with `issues` array: each element = one issue
2. Map fields directly where names match the schema
3. For non-matching field names, use best-effort mapping:
   - `summary` / `name` / `subject` → title
   - `details` / `body` / `text` → description
   - `priority` → severity
   - `type` / `kind` → category
   - `file` / `path` / `component` → location
   - `fix` / `suggestion` → recommendation

**CSV file:**
1. Parse header row to identify columns
2. Each data row = one issue
3. Map column names to schema fields using same best-effort mapping as JSON

For all formats:
- Apply the same category/severity inference rules from Step 3 for any missing fields
- Set **source** to `"direct"` for all parsed issues

## Step 5: Validate Parsed Issues

1. Verify at least one issue was successfully parsed
2. For each issue, check that `title` and `description` are non-empty
3. If an issue has no title: synthesize from description (first ~120 chars)
4. If an issue has no description: use the title as description
5. Fill remaining empty fields with defaults:
   - severity → "Medium"
   - category → "Bug"
   - location → "N/A"
   - stepsToReproduce → "N/A"
   - expectedBehavior → "N/A"
   - actualBehavior → description text
   - recommendation → "N/A"
6. If zero issues could be parsed: **STOP** and inform user — "Could not extract any issues from the provided input. Please describe the issue(s) more specifically."

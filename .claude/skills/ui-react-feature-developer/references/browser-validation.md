# Task 5 — Browser Validation: Execution Steps

Strict step-by-step procedure for Task 5. Execute in order. Do not skip steps.

---

## Critical Rules

- The implementation MUST pass all requirements (required sections, elements, layout from the implementation plan and user request).
- When Figma links were provided: the implementation MUST pass Figma design comparison. Do not proceed to Final steps until Figma validation passes.
- Zero blocking issues is required. Run validation at most 3 times; after 3 runs, present the list of remaining issues to the user for decision.

---

## Step 1: Track Run Count

- Start with run count = 0
- Increment before each spawn
- Do not exceed 3 runs

## Step 2: Spawn Sub-Agent

```
Use Task tool with subagent_type="general-purpose"
```
- Do not pass any context, sub-agent should start with clean context.

**Sub-agent prompt template** (universal; fill run number, optionally add previous context for run 2+):
```
Use ui-browser-validator skill and follow its workflow exactly.

Validate the implemented UI feature.

**Validation run**: [N]/3 (e.g. 1/3, 2/3, 3/3)

**Project root**: [ABSOLUTE_PATH_TO_FRONTEND_OR_PROJECT_ROOT]

**Routes to validate**: [LIST OF ROUTES IMPLEMENTED - e.g. /, /dashboard, /settings - one per line]

**Requirements** (from implementation plan and user request): [LIST ALL REQUIRED SECTIONS, ELEMENTS, LAYOUT - e.g. main heading, form submit button, data table, sidebar, header - or "per design" when Figma provided. The implementation MUST pass all requirements.]

**Implementation plan path**: [FULL PATH TO .sdlc-cgen/ui/plans/react_feature_developer_HASH.md - the design document created in Task 1]

**Figma links** (if provided in original request): [PASTE ALL FIGMA URLs FOR DESIGN COMPARISON - or "None" if no Figma design was provided. When Figma is provided, the implementation MUST pass Figma design validation.]

**Previous validation context** (optional; include for run 2+):
- **Resolved issues**: [LIST OF ISSUES FIXED SINCE LAST RUN - or "None" for run 1]
- **Last validation file**: [FULL_PATH_TO_LAST_BROWSER_ISSUES_FILE - e.g. .sdlc-cgen/validations/browser_issues_abc123.json - or omit for run 1]
```

## Step 3: Process Results

- **Success** (zero blocking issues, all requirements met, Figma validation passed when applicable): Proceed to Final steps.
- **Error** (blocking issues, missing requirements, or Figma design discrepancies):
  1. Fix each blocking issue in the implementation.
  2. If run count < 3: Re-run Task 5 (spawn sub-agent again with next run number, resolved issues list, and path to last validation file).
  3. If zero blocking issues and all requirements/Figma pass → proceed to Final steps.
  4. If run count >= 3: Stop. Present the list of remaining issues to the user. Output: `Browser test failed after 3 runs. [X] blocking issues remain. [List issues]. User decision required: fix manually, accept as-is, or adjust scope.`
  5. Do NOT proceed to Final steps; do NOT mark feature as complete until user decides.
- Non-blocking issues (e.g. warnings): log and optionally fix; do not block completion.

## Final Steps

- Output: `Feature was implemented successfully.`

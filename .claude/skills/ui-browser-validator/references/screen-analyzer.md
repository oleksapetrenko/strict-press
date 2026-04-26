# Task 3 — Screen Analyzer: Execution Steps

Strict step-by-step procedure for Task 3. Execute when no console errors. Always consider requirements.

**Exclusions**: Do not flag data-related differences (cell values, dynamic content, mock data).

---

## Step 1: Choose Mode

Select based on available inputs:

1. **No screenshots** — Verify sections per requirements only
2. **Figma** — Design vs implementation comparison
3. **Screenshot provided** — Compare against reference

## Step 2: Execute Per Mode

### Mode A: No Screenshots

- Verify all required sections are present per requirements
- Use `agent-browser snapshot -i` to check structure
- Record missing sections as blocking

### Mode B: Figma

- Use `get_screenshot(fileKey, nodeId)` via Figma MCP for design
- Take implementation screenshot: `agent-browser screenshot .sdlc-cgen/ui/temp/screenshot_[route].png --full`
- For each section-level node: per-element screenshot via `agent-browser eval` + `agent-browser screenshot <selector>`
- Compare design vs implementation using [figma-comparison-checklist.md](figma-comparison-checklist.md)

### Mode C: Screenshot Provided

- Compare implementation screenshot against requirements or reference
- Use checklist for structure, layout, typography

## Step 3: Record Discrepancies

For each discrepancy:

- **element** — Element identifier (label or position)
- **attribute** — Attribute that differs
- **expected** — Value from design/requirements
- **actual** — Value in implementation
- **severity** — blocking or non-blocking

Do not flag data-related differences (cell values, dynamic content, mock data variance).

---

**Next Step**: Proceed to Task 4 (REPORT) after analysis.

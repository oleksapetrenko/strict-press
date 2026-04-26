# Figma MCP: Section Node ID Collection

**When to use:** When the user provides a Figma URL and the feature has UI work. This reference MUST be read before any skill uses Figma MCP tools to collect section node IDs for breakdowns or user stories.

---

## Overview

Use `get_metadata` with `get_screenshot` to collect node IDs for each section of a Figma design. Output is a structured list of sections with proper Figma links (node IDs). **Do not use `get_design_context`** — metadata flow only.

## Prerequisites

- Figma MCP server must be connected and accessible
- User must provide a Figma URL: `https://figma.com/design/:fileKey/:fileName?node-id=1-2`
  - `:fileKey` — file key (segment after `/design/`)
  - `1-2` — node ID (value of `node-id` query parameter)
- **OR** with `figma-desktop` MCP: user can select a node in the Figma desktop app (no URL required)

## Workflow

### Step 0: Verify Figma MCP is Available

When Figma links are provided:

1. Attempt a lightweight call: `get_metadata` or `whoami` to verify the server responds.
2. **If Figma MCP is NOT available:** STOP. Report: "Figma MCP is not configured or not available. Figma links cannot be processed. Please configure Figma MCP and retry."
3. **If successful:** Proceed.

### Step 1: Parse Figma URL

**URL format:** `https://figma.com/design/:fileKey/:fileName?node-id=1-2`

**Extract:**
- **File key:** `:fileKey`
- **Node ID:** `1-2`

**Example:** `https://figma.com/design/kL9xQn2VwM8pYrTb4ZcHjF/DesignSystem?node-id=42-15`
- File key: `kL9xQn2VwM8pYrTb4ZcHjF`
- Node ID: `42-15`

**Note:** With `figma-desktop` MCP, only `nodeId` is needed; the server uses the currently open file.

### Step 2: Fetch Metadata and Screenshot

1. **Get metadata:**
   ```
   get_metadata(fileKey=":fileKey", nodeId="1-2")
   ```
   Returns XML with node IDs, types, names, positions, and sizes for the tree.

2. **Get screenshot:**
   ```
   get_screenshot(fileKey=":fileKey", nodeId="1-2")
   ```
   Provides visual reference for identifying sections.

### Step 3: Extract Section Node IDs from Metadata

From the metadata XML output:

- Identify top-level sections (frames, groups, or major containers)
- Each section has a `node-id` attribute in the metadata
- Map section names to their node IDs
- **Also identify the root/full-page node**: This is the node ID that was passed as input (from the original Figma URL). Record it separately as the full page layout node — it represents the entire page containing all sections.

### Step 4: Output — List of Sections with Node ID Links

Produce a structured list of sections with proper Figma links:

**Format:**
```markdown
## Figma Sections

**Full Page Layout:** `{root-node-id}` — https://figma.com/design/{fileKey}/{fileName}?node-id={root-node-id}

| Section | Node ID | Link |
|---------|---------|------|
| {section_name} | {node-id} | https://figma.com/design/{fileKey}/{fileName}?node-id={node-id} |
```

**Example:**
```markdown
## Figma Sections

**Full Page Layout:** `1-2` — https://figma.com/design/kL9xQn2VwM8pYrTb4ZcHjF/DesignSystem?node-id=1-2

| Section | Node ID | Link |
|---------|---------|------|
| Header | 42-15 | https://figma.com/design/kL9xQn2VwM8pYrTb4ZcHjF/DesignSystem?node-id=42-15 |
| Sidebar | 42-28 | https://figma.com/design/kL9xQn2VwM8pYrTb4ZcHjF/DesignSystem?node-id=42-28 |
| Content Area | 42-31 | https://figma.com/design/kL9xQn2VwM8pYrTb4ZcHjF/DesignSystem?node-id=42-31 |
| Card Grid | 42-45 | https://figma.com/design/kL9xQn2VwM8pYrTb4ZcHjF/DesignSystem?node-id=42-45 |
```

**Alternative (list format):**
```markdown
## Figma Sections

**Full Page Layout:** `1-2` — https://figma.com/design/kL9xQn2VwM8pYrTb4ZcHjF/DesignSystem?node-id=1-2

- **Header** — [42-15](https://figma.com/design/kL9xQn2VwM8pYrTb4ZcHjF/DesignSystem?node-id=42-15)
- **Sidebar** — [42-28](https://figma.com/design/kL9xQn2VwM8pYrTb4ZcHjF/DesignSystem?node-id=42-28)
- **Content Area** — [42-31](https://figma.com/design/kL9xQn2VwM8pYrTb4ZcHjF/DesignSystem?node-id=42-31)
- **Card Grid** — [42-45](https://figma.com/design/kL9xQn2VwM8pYrTb4ZcHjF/DesignSystem?node-id=42-45)
```

## Rules

- **Do NOT call `get_design_context`** — metadata + screenshot only
- Links must use the correct `node-id` format (e.g. `42-15`, not `4215`)
- Use screenshot to verify section names match visual structure

## Common Issues

**Figma MCP not available:** STOP. Report that Figma MCP must be configured.

**Metadata returns empty or minimal tree:** The node may be a leaf. Use the root node ID as the single section.

**Node ID format:** Figma node IDs use hyphen format (`1-2`, `42-15`). Ensure links use `?node-id=` (with hyphen).

# Task 2 — Implement: Execution Steps

Strict step-by-step procedure for Task 2. Execute in order. Do not skip steps.

---

## Rules

### Token Extraction

**ALWAYS** respect token store prioritization: get_variable_defs (Priority 1) > get_design_context (Priority 2) > parsed from assets (Priority 3)
**ALWAYS** merge tokens ensuring Priority 1 overrides Priority 2, which overrides Priority 3
**ALWAYS** include only the highest priority version of each token (no duplicates)
**NEVER** use a lower priority token value when a higher priority token with the same name exists

### Asset Parsing

**ALWAYS** extract and parse asset URLs immediately after getting design context response
**ALWAYS** scan design context response for asset constants matching pattern: `const imgName = "https://www.figma.com/api/mcp/asset/[uuid]"`
**ALWAYS** download each asset URL found using WebFetch tool before parsing
**ALWAYS** parse SVG assets for these attributes: `fill` (color tokens), `stroke` (color/border tokens), `stroke-width` (border width tokens), `opacity` (opacity tokens), `style` (CSS tokens), `<style>` tags (CSS rules)

### Token Naming

**ALWAYS** use constant variable name as context for token names from Figma assets: `imgLine2` → `color-line-2`, `border-line-2`
**ALWAYS** use file name as context for token names from provided images/assets
**ALWAYS** add property type suffix: `-fill`, `-stroke`, `-width`, etc.

### Documentation

**ALWAYS** add usage documentation for parsed asset tokens including: source asset URL, variable/file name reference, usage context from design

---

## Step 1: Get Figma Data

**If Figma link(s) provided:**

**CRITICAL**: If a Figma link is provided but Figma MCP is not configured, STOP immediately and ask the user to configure the Figma MCP server. Do not proceed.

For each Figma link:
1. Parse Figma URL for file key and node ID
2. Run `get_variable_defs(fileKey, nodeId)` — store tokens as **Priority 1**
3. Run `get_design_context(fileKey, nodeId)` — store tokens as **Priority 2**, save full response for Step 2

**If no Figma link is provided:** Skip to Step 3.

## Step 2: Parse Assets

**If design context response was received from Step 1:**

1. Scan response for asset constants matching pattern: `const imgName = "https://www.figma.com/api/mcp/asset/[uuid]"`
2. Extract constant names and URLs
3. Download each asset using WebFetch tool
4. Determine file type from content
5. For SVG assets, extract: `fill` (color tokens), `stroke` (color/border tokens), `stroke-width` (border width tokens), `opacity` (opacity tokens), `style` attributes (CSS tokens), `<style>` tags (CSS rules)
6. Generate token names using constant name (Figma) as context (e.g., `imgLine2` → `color-line-2`)
7. Add property type suffix (`-fill`, `-stroke`, `-width`, etc.)
8. Add usage documentation (source asset URL, variable name reference, usage context from design)
9. Store parsed tokens as **Priority 3**

**If images/assets were provided as input:**

1. Use provided images/assets directly
2. Determine file type from content
3. Parse content for design tokens (SVG attributes as above)
4. Generate token names using file name as context
5. Add property type suffix (`-fill`, `-stroke`, `-width`, etc.)
6. Add usage documentation (source file name, usage context)
7. Store parsed tokens as **Priority 3**

**If no assets/images:** Skip to Step 3.

## Step 3: Merge and Write Tokens

1. Read [rules.md](rules.md) and apply during implementation
2. Merge tokens from Steps 1 and 2: Priority 1 (base) → add Priority 2 (non-conflicting) → add Priority 3 (non-conflicting with Priority 1 or 2)
3. Implement tokens following project conventions from Task 1 design document, using format from [example.md](example.md)
4. If token file exists at target location: merge tokens with existing file
5. If no token file exists: create new token file with merged tokens
6. Add usage documentation for parsed asset tokens (source URL, variable name, usage context)

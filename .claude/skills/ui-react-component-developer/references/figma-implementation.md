# Figma Implementation Reference

**When a Figma link is provided, use this reference. FIGMA DESIGN IS TOP PRIORITY for how the component looks. Requirements are about behavior only.**

This skill works with single component nodes only—not large Figma frames or multi-section layouts.

## Prerequisites

- Figma MCP server must be connected
- Figma URL format: `https://figma.com/design/:fileKey/:fileName?node-id=1-2`

## Workflow

### Step 1: Get Node ID

- **File key:** segment after `/design/`
- **Node ID:** value of `node-id` query parameter (e.g. `42-15`)

### Step 2: Fetch Design Context

```
get_design_context(fileKey=":fileKey", nodeId="1-2")
```

Returns: layout, typography, colors, component structure, spacing. If truncated, use `get_metadata` first, then fetch child nodes individually.

### Step 3: Capture Visual Reference

```
get_screenshot(fileKey=":fileKey", nodeId="1-2")
```

Screenshot is the source of truth for visual validation.

### Step 4: Download Required Assets

- Use `localhost` sources from Figma MCP directly—do not modify
- Do NOT add new icon packages—all assets from Figma payload
- Do NOT use placeholders if a `localhost` source is provided

### Step 5: Translate to Project Conventions

- Treat Figma output as design representation, not final code style
- Replace Tailwind with project utilities or design tokens
- Reuse existing components when possible
- Use project color system, typography, spacing tokens

### Step 6: Achieve 1:1 Visual Parity

- **FIGMA DESIGN IS TOP PRIORITY** for how the component looks
- Requirements define behavior only (interactions, states, logic)
- Use design tokens from Figma where available
- When project tokens differ from Figma, prefer project tokens but adjust for visual match
- Follow WCAG for accessibility

### Step 7: Validate Against Figma

- [ ] Layout matches (spacing, alignment, sizing)
- [ ] Typography matches (font, size, weight, line height)
- [ ] Colors match exactly
- [ ] Interactive states work (hover, active, disabled)
- [ ] Assets render correctly
- [ ] Accessibility standards met

## Example: Implementing a Button Component

1. Parse URL: fileKey, nodeId
2. Run `get_design_context` and `get_screenshot`
3. Download assets from Figma
4. Check for existing button component; extend or create
5. Map Figma colors to project design tokens
6. Validate against screenshot

## Rules

- Visual source of truth hierarchy is defined in [requirements-reading.md](requirements-reading.md) Step 2 — follow it.
- Do not implement based on assumptions—always fetch design context and screenshot first.
- Reuse existing components before creating new ones.

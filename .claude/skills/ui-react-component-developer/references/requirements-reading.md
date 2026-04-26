# Task 1 — Design: Execution Steps

Strict step-by-step procedure for Task 1. Execute in order. Do not skip steps.

---

## Step 1: Read Requirements

**If requirements text is provided:**
- **ALWAYS** derive scope from requirements text — NOT from Figma or images
- **ALWAYS** implement only what is described in requirements
- **NEVER** implement elements present in Figma or images but not described in requirements
- **ALWAYS** identify and highlight as out of scope any elements shown in Figma or images that are not in requirements; do not include them in the implementation plan

**If no requirements text is provided:** scope comes from the visual source (Figma or screenshots) as determined in Step 2.

## Step 2: Determine Visual Source

Strict priority hierarchy — first match wins:

1. **Figma link provided** → Figma is the absolute authority on appearance. Read [figma-implementation.md](figma-implementation.md) and follow its workflow (get_design_context, get_screenshot, assets, 1:1 parity)
2. **Screenshots/images provided (no Figma)** → Screenshots are the authority on appearance
3. **Requirements text only (no visuals)** → Requirements text drives appearance; follow existing project patterns from PROJECT_SPEC.MD
4. **Nothing provided** → Stop and ask the user before proceeding

**ALWAYS** treat requirements text as describing behavior, interactions, and how the component works — NOT how it looks — when any visual source is available

**NEVER** derive visual appearance (layout, colors, spacing, typography, sizes) from requirements text when Figma or screenshots/images are available

## Step 3: Read Project Context

- Read [rules.md](rules.md). **Rules from this file are binding — they govern every decision in the plan and override any agent assumption. There is no valid reason to deviate.**
- Read `[project_folder]/PROJECT_SPEC.MD` for project technical details (if exists). **PROJECT_SPEC.MD is binding — all styling, token format, folder structure, and tooling decisions must match it exactly.**

## Step 4: Analyze Scope and Structure

1. Produce: list in-scope items derived from requirements; list out-of-scope items from Figma/images
2. Analyze project folder structure and package organization
3. For complex components (tables, charts, carousels): determine if external package is needed; if yes, propose installation with alternatives (DO NOT install without approval)

## Step 5: Design Component API

1. Design props structure, TypeScript types, default values, ref forwarding, ARIA props
2. Plan variant dimensions: visual, semantic, size, state — use separate props for each
3. Plan composition pattern (simple, compound, slots, render props)
4. Plan file structure following existing project organization

## Step 6: Create Design Document

- Fill all sections using [component-design-template.md](../assets/component-design-template.md)
- Write to `.sdlc-cgen/ui/plans/react_component_developer_[HASH].md` (hash from `openssl rand -hex 8`)
- This document becomes the source of truth for Task 2 — do not deviate from it during implementation

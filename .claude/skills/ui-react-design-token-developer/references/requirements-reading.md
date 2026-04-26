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

1. **Figma link provided** → Figma is the absolute authority on token values. Use `get_variable_defs` and `get_design_context` to extract tokens
2. **Screenshots/images provided (no Figma)** → Parse images for design tokens (colors, typography, spacing)
3. **Requirements text only (no visuals)** → Requirements text drives token definitions; follow existing project patterns from PROJECT_SPEC.MD
4. **Nothing provided** → Stop and ask the user before proceeding

## Step 3: Read Project Context

- Read [rules.md](rules.md). **Rules from this file are binding — they govern every decision in the plan and override any agent assumption. There is no valid reason to deviate.**
- Read `[project_folder]/PROJECT_SPEC.MD` for project technical details (if exists). **PROJECT_SPEC.MD is binding — all token format, naming convention, folder structure, and tooling decisions must match it exactly.**

## Step 4: Analyze Project Structure

1. Search for existing token files (CSS, TypeScript, JSON, SCSS, Tailwind config)
2. Read existing token files to understand format, naming conventions, and organization structure
3. Determine target location: merge with existing file if found, or create new file based on project type

## Step 5: Plan Token Extraction

1. Identify token categories to extract (colors, typography, spacing, borders, shadows, etc.)
2. Plan Figma extraction strategy (get_variable_defs for Priority 1, get_design_context for Priority 2, assets for Priority 3)
3. Plan token naming based on existing project conventions
4. Plan output format matching project's styling system

## Step 6: Create Design Document

- Fill all sections using [token-design-template.md](../assets/token-design-template.md)
- Write to `.sdlc-cgen/ui/plans/react_design_token_developer_[HASH].md` (hash from `openssl rand -hex 8`)
- This document becomes the source of truth for Task 2 — do not deviate from it during implementation

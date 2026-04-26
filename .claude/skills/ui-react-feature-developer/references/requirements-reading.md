# Task 1 — Design: Execution Steps

Strict step-by-step procedure for Task 1. Execute in order. Do not skip steps.

---

## Step 0: Validate Prerequisites

1. Verify `package.json` exists in the project root. If not, STOP and ask the user.
2. Verify `node_modules/` exists. If not, STOP and ask the user to run the package manager install.
3. Check if `PROJECT_SPEC.MD` exists. If missing, STOP and ask the user to run the `ui-project-analyzer` skill first. Do not proceed without it — PROJECT_SPEC.MD defines the project's styling system, token format, folder structure, and tooling conventions.
4. Ensure output directories exist. Run: `mkdir -p .sdlc-cgen/ui/plans .sdlc-cgen/ui/temp .sdlc-cgen/validations`

## Step 1: Read Requirements

**If requirements text is provided:**
- **ALWAYS** derive scope from requirements text — NOT from Figma or images
- **ALWAYS** implement only what is described in requirements
- **NEVER** implement elements present in Figma or images but not described in requirements
- **ALWAYS** identify and highlight as out of scope any elements shown in Figma or images that are not in requirements; do not include them in the implementation plan

**If no requirements text is provided:** scope comes from the visual source (Figma or screenshots) as determined in Step 2.

## Step 2: Determine Visual Source

Strict priority hierarchy — first match wins:

1. **Figma link provided** → Figma is the absolute authority on appearance. Use Figma MCP to extract design context (`get_design_context`, `get_screenshot`). Save context for Task 2. If context is lost from the conversation window during implementation, re-fetch via Figma MCP.
2. **Screenshots/images provided (no Figma)** → Screenshots are the authority on appearance
3. **Requirements text only (no visuals)** → Requirements text drives appearance; follow existing project patterns from PROJECT_SPEC.MD
4. **Nothing provided** → Stop and ask the user before proceeding

**ALWAYS** treat requirements text as describing behavior, interactions, and how the feature works — NOT how it looks — when any visual source is available

**NEVER** derive visual appearance (layout, colors, spacing, typography, sizes) from requirements text when Figma or screenshots/images are available

**API specs**: When OpenAPI specs or data model specs are provided, use them as the source of truth for endpoint paths, request/response shapes, and entity structures — do not derive these from requirements text.

## Step 3: Read Project Context

- Read [rules.md](rules.md). **Rules from this file are binding — they govern every decision in the plan and override any agent assumption. There is no valid reason to deviate.**
- Read `PROJECT_SPEC.MD` for project technical details (if exists). **PROJECT_SPEC.MD is binding — all styling, token format, folder structure, and tooling decisions must match it exactly.**
- Read `FOLDER.md` files for project folder structure (if exists)

## Step 4: Analyze Scope and Structure

1. Read requirements and produce: list feature scope (pages, components, hooks) derived from requirements
2. Produce: list out-of-scope items (from Figma/images, not in requirements)
3. Identify existing components in the project; reuse when suitable; create new only when no existing component fits
4. Produce: list integration points — API endpoints, state (local vs global), routes
5. Produce: list required hooks, utilities, and shared types
6. Produce: state placement — which data is local, which is global
7. Identify the project's routing library (react-router, TanStack Router, Next.js router, etc.) from package.json and existing route files
8. For complex features: determine if external package is needed; if yes, propose installation with alternatives (DO NOT install without approval)

## Step 5: Design Feature Architecture

1. Define pages, routes, and their paths using the project's identified routing library
2. Define component hierarchy and composition for each page
3. When API integration is required: define API layer structure (client class, hooks/queries, types)
4. When forms are required: define form handling and validation
5. Define state management (local state, server state, shared/global state)
6. Map visual specs to project design tokens — when a required token does not exist, create it following the project's existing token system and conventions from PROJECT_SPEC.MD; place new tokens in the project's designated token files, never inline in components
7. Plan accessibility (landmarks, heading hierarchy, focus order, keyboard navigation)
8. Plan error handling: Error Boundaries at route boundaries, error states for async operations, form validation error display
9. Match file structure to existing project layout (per FOLDER.md or project conventions)
10. Verify all planned implementation files stay under the 150-line rule (excludes tests, mocks, MSW, stories) — split files proactively if needed

## Step 6: Create Design Document

- Fill all sections using [feature-design-template.md](../assets/feature-design-template.md)
- Ensure `.sdlc-cgen/ui/plans/` directory exists (created in Step 0)
- Write to `.sdlc-cgen/ui/plans/react_feature_developer_[HASH].md` (hash from `openssl rand -hex 8`)
- This document becomes the source of truth for Task 2 — do not deviate from it during implementation

## Step 7: Validate Design Document

Before proceeding to Task 2, verify the design document is complete:

1. Read the design document and confirm these required sections exist:
   - **§1 Scope** (with In Scope and Out of Scope)
   - **§2 Pages & Routes** (with routing library identified)
   - **§3 Component Hierarchy**
   - **§6 State Management**
   - **§7 Design Tokens & Layout**
   - **§8 Accessibility**
   - **§9 Error Handling & Error Boundaries**
   - **§10 File Structure**
   - **§11 Dependencies**
   - **§12 Implementation Checklist** (with at least one item)
2. Conditional sections (§4 API Layer, §5 Forms & Validation) — verify they exist when the feature requires them
3. If any required section is missing or empty: fix it before proceeding
4. Confirm: design document is ready → proceed to Task 2

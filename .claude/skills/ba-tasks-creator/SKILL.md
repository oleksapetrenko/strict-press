---
name: ba-tasks-creator
description: Generate feature breakdowns and user story files from BA specs, OpenAPI specs, or requirements documents. Triggers on "create breakdown", "generate user stories from specs", or when spec documents and feature names are provided.
---

# BA Task Creator

## Overview

Generate structured feature breakdowns and user stories from specification documents. Read spec files, extract requirements, and create breakdown checklists with individual story files using templates. Never implement code — only create documentation artifacts.

## Scope

This skill generates BA documentation artifacts: feature breakdowns, canonical OpenAPI and DBML files, and user story files from specification documents. It does NOT implement code, modify application source files, or create infrastructure/CI configs. If only code changes are needed, skip this skill entirely.

## Output Paths

All files are created under `.sdlc-cgen/breakdown/[F_ID]_[FEATURE_NAME]/`:

- `[F_ID]`: Format `F-NNN` (e.g., `F-001`). Determined by running `bash skills/ba-tasks-creator/scripts/get-id.sh` (or `bash skills/ba-tasks-creator/scripts/get-id.sh .sdlc-cgen/breakdown` with an explicit path). The script scans existing folders and returns the next sequential ID.
- `[FEATURE_NAME]`: kebab-case (e.g., `order-management`)

Example: `.sdlc-cgen/breakdown/F-001_order-management/`

## Workflow

**CRITICAL RULE**: When this skill is invoked, you MUST immediately create the following tasks (TODO) structure. Execute tasks (todos) in strict order. Never skip a task without its completion.

1. **Task 1 - COLLECT**: Gather required inputs for breakdown generation
2. **Task 2 - ANALYZE**: Read and analyze specification documents
3. **Task 3 - DATA ARTIFACTS**: Generate canonical OpenAPI and DBML files
4. **Task 4 - EPIC**: Generate epic breakdown file
5. **Task 5 - STORIES**: Generate user story files
6. **Task 6 - VALIDATION**: Validate outputs and present results

### Task 1 - COLLECT

**Purpose**: Gather required inputs for breakdown generation.

**How to execute**:
- Verify the following required inputs are available:
  - Feature name (identifier for the feature)
  - Specs folder path (containing specification documents)
  - Figma link (only if feature has UI work)
- **CRITICAL**: If any required input is missing, STOP and ask user before proceeding
- Run `bash skills/ba-tasks-creator/scripts/get-id.sh` to obtain `[F_ID]` deterministically. Use this value for all output paths in subsequent tasks.

**Next Step**: Proceed to Task 2 after all required inputs are gathered.

- **CRITICAL** When a Figma URL is provided: read [figma.md](references/figma.md) first and follow its workflow strictly.

### Task 2 - ANALYZE

**Purpose**: Read all specs and extract requirements, APIs, data models, and acceptance criteria.

**How to execute**:
- Read all files in the provided specs folder
- Extract: feature requirements and user flows, API endpoints and schemas (from OpenAPI specs), data models and technical constraints, acceptance criteria and edge cases
- Identify the complete domain data model (all entities, relationships, and enums) — each story will include only the entities relevant to it, but with complete field definitions
- Verify extracted information is sufficient: feature requirements and user stories are clear, API endpoints and data models identified (if applicable)
- **CRITICAL**: If information is missing or unclear, STOP and ask user specific questions to clarify before proceeding

**Next Step**: Proceed to Task 3 after analysis is complete and information is sufficient.

### Task 3 - DATA ARTIFACTS

**Purpose**: Generate canonical, cross-validated data artifacts before story breakdown.

**Output files:**
- `.sdlc-cgen/breakdown/[F_ID]_[FEATURE_NAME]/openapi.yaml` — complete OpenAPI spec covering ALL feature endpoints
- `.sdlc-cgen/breakdown/[F_ID]_[FEATURE_NAME]/data-models.dbml` — complete DBML covering ALL domain entities

**How to execute**:

1. **Before writing any file, produce a Modeling Decisions table** classifying every domain concept from Task 2:

   | Concept | Classification | DBML | OpenAPI |
   |---------|---------------|------|---------|
   | `Order` | Entity | Table `orders` | Schema `Order` |
   | `Address` | Entity | Table `addresses` with FK to parent | Schema `Address` |
   | `OrderSummary` | API-only DTO | *(no table)* | Schema `OrderSummary` |

   **Classifications:**
   - **Entity** — Has its own DB table AND its own OpenAPI schema. Table name = snake_case plural; schema name = PascalCase singular. Field names/types MUST match exactly between the two artifacts. If a concept appears as a named schema in OpenAPI, it MUST have a corresponding table in DBML.
   - **API-only DTO** — OpenAPI schema only. No corresponding DBML table. Used for computed, aggregated, or projected responses that are never persisted.

   **Rule**: If a concept appears as a named `$ref` schema in OpenAPI, it MUST be classified as an Entity (not embedded in another table as flat columns). Flat column embedding in DBML must not be used when the API presents that concept as a distinct named schema.

   **CRITICAL**: Do not proceed until every concept is classified. If ambiguous, STOP and ask the user.

2. Generate `openapi.yaml` based on Task 2 analysis and the Modeling Decisions table:
   - All endpoints for the feature (not scoped per story yet)
   - All schemas fully defined in `components/schemas` (no unresolved `$ref`)
   - Standard OpenAPI 3.x structure
   - **Naming convention**: ALL names — schema property names AND query/path/header parameter names — MUST use the same case convention throughout the entire spec. Derive the convention from the input spec; default to `snake_case` when no spec is provided. Never mix camelCase parameters with snake_case properties or vice versa.

3. Generate `data-models.dbml` based on Task 2 analysis and the Modeling Decisions table:
   - All domain entities, enums, and relationships
   - Each entity fully defined (all fields, constraints, foreign keys)
   - NO UI-specific models (form schemas, component props, client state)
   - **Entity rule**: Every concept classified as Entity MUST have its own table. Do not embed it as flat prefixed columns in a parent table if OpenAPI presents it as a named schema.

4. **Cross-validate consistency** using the Modeling Decisions table as source of truth:

   **Entity checks (for every Entity concept):**
   - The DBML table MUST exist with the corresponding snake_case plural name
   - Every non-computed OpenAPI schema property MUST appear as a DBML column with compatible type
   - Every DBML column MUST appear as an OpenAPI schema property (or map to a `$ref` relation property)
   - Foreign key columns in DBML MUST align with `$ref` or id-typed properties in OpenAPI
   - Enums in DBML MUST match enum values in corresponding OpenAPI schemas

   **API-only DTO checks:**
   - Concept MUST appear in `components/schemas`; no DBML table for it MUST exist

   **All patterns:**
   - No `$ref` in `openapi.yaml` may be unresolved
   - All parameter names and schema property names use the same case convention (e.g., all snake_case)

5. **CRITICAL**: Resolve all inconsistencies before proceeding. If ambiguous, STOP and ask the user which version is correct.

**Next Step**: Proceed to Task 4 only after both files are created and consistent.

### Task 4 - EPIC

**Purpose**: Create epic breakdown file using extracted information.

**How to execute**:
- Create breakdown file using `assets/epic.template.md`
- **File:** `.sdlc-cgen/breakdown/[F_ID]_[FEATURE_NAME]/epic.md`
- Fill all template sections using extracted information from Task 2. Follow template comments for format and quality guidelines
- **CRITICAL**: If information is unclear or missing, STOP and ask user specific questions before proceeding

**Next Step**: Proceed to Task 5 after epic.md is created.

### Task 5 - STORIES

**Purpose**: Create user story files for each story in the breakdown.

**How to execute**:
- For each user story in breakdown, create a story file using `assets/story.template.md`
- **File:** `.sdlc-cgen/breakdown/[F_ID]_[FEATURE_NAME]/stories/us-{number}.md`
- Fill all template sections using extracted information from Task 2. Follow template comments for format and quality guidelines
- **Data model scoping**: Extract ONLY entities directly read or written by this story's endpoints from `data-models.dbml`. Copy entity definitions as-is (do not rewrite them). Do not copy the full domain model into every story.
- **OpenAPI spec scoping**: Extract ONLY endpoints relevant to this story from `openapi.yaml`. Copy referenced schemas from `components/schemas` as-is (do not rewrite them).
- **Full page Figma layout**: When a full page Figma layout URL was collected (from the figma.md workflow), include the **Full Page** line from the story template in each UI-relevant story (stories that have Figma section links). Omit it for stories without UI work.
- **CRITICAL**: If information is unclear or missing, STOP and ask user specific questions before proceeding

**Next Step**: Proceed to Task 6 after all story files are created.

### Task 6 - VALIDATION

**Purpose**: Verify all outputs and present results to user.

**How to execute**:

1. **Run validation checks**:
   - All template placeholders filled (no `[...]` markers remain in generated files)
   - User stories consecutively numbered (US-1, US-2, US-3...)
   - Each user story has at least 2 acceptance criteria
   - Source spec references are valid file paths or URLs
   - Story dependencies in epic.md match actual story files created
   - `openapi.yaml` exists and has no unresolved `$ref` references
   - `data-models.dbml` exists and covers all entities referenced across stories
   - Each story's OpenAPI schemas are exact subsets of `openapi.yaml` components/schemas (no divergence)
   - Each story's DBML entities are exact subsets of `data-models.dbml` (no divergence)
   - Data models section contains only entities relevant to that story, each fully defined in DBML
   - No UI-specific models (form schemas, component props) appear in Data Models
   - All OpenAPI parameter names and schema property names follow the same case convention throughout (no mixing camelCase and snake_case)

2. **If validation fails**: Fix issues before presenting. If unfixable, report specific problems to user.

3. **Display summary of generated content**:
   - List all files created with full paths
   - Count of user stories generated
   - Any warnings about information that was inferred or needs user review

**Final Steps**: Output completion summary.

## Story Grouping Rules

- **Sorting and pagination MUST be in the same user story.** Never split sorting, pagination, and page size controls across stories — these are tightly coupled table behaviors.
- **Search and filtering are separate from pagination/sorting.** Search/filter can be its own story but should not duplicate pagination/sorting parameters in its OpenAPI spec.

## Error Handling

- **Missing inputs** — STOP and ask the user before proceeding
- **Ambiguous domain concepts** — STOP, ask the user for clarification before generating any artifacts
- **Validation failures** — Fix issues before presenting; if unfixable, report specific problems to the user
- **Figma MCP unavailable** — STOP, report the issue to the user and ask them to configure the MCP server before continuing

## What Never to Do

- **Proceed without mandatory inputs** - STOP and ask user for missing specs folder or feature name
- **Skip validation** - If information is unclear, STOP and ask before generating
- **Invent content** - All requirements extracted from specs, never invented
- **Split tightly coupled behaviors** - Sorting, pagination, and page size must always be in the same user story
- **Include irrelevant specs** - Only relevant API endpoints per story; data models must include only entities relevant to the story, each fully defined in DBML
- **Implement code** - This skill only creates documentation

## Assets

- `assets/epic.template.md` - Epic breakdown structure
- `assets/story.template.md` - User story structure


## Quick Reference Checklist

- [ ] All required inputs gathered (feature name, specs folder, Figma link if UI)
- [ ] All spec files read and requirements extracted
- [ ] Canonical `openapi.yaml` and `data-models.dbml` generated and cross-validated
- [ ] Epic breakdown file created and template filled
- [ ] All user story files created with template filled (data extracted from canonical files)
- [ ] Validation passed (no placeholders, consecutive numbering, 2+ AC per story, stories are subsets of canonical files)
- [ ] Summary presented to user

## Key Principles

- **Spec-driven**: Extract from specs, never invent
- **Traceability**: Link requirements to source sections
- **Specificity**: Requirements must be testable and measurable
- **Structure**: Follow templates exactly

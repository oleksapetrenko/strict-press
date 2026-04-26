---
name: ui-planner
description: Generate structured UI implementation plans focused on business requirements. Use when planning frontend work from Figma designs, API specs, or user stories. Creates task breakdowns with dependencies and skill assignments.
---

# UI Planner

## Overview

Use this skill when you need to create a structured implementation plan for UI/frontend work. It analyzes provided artifacts (Figma designs, API specifications, user stories) and generates a business-requirement-focused plan that breaks down work into actionable tasks. The plan focuses on **WHAT** to build rather than **HOW** to implement it, strictly enforces artifact usage, and assigns tasks to appropriate specialized skills. It classifies components as shared or feature-specific and creates dependencies between tasks.

## Configuration Variables
**Required variables:**
- `artifacts_folder` - The root folder for project artifacts (used for context, but not for the plan file path).
- The final artifact will be created in `.sdlc-cgen/ui/plans/[datestamp]/PLAN_IMPLEMENTATION.md` relative to the workspace root folder.

**Datestamp Generation:**
- Generate datestamp using: `date +%Y%m%d%H%M%S` (bash command)
- If bash is not available, use alternative methods:
  - Python: `python3 -c "from datetime import datetime; print(datetime.now().strftime('%Y%m%d%H%M%S'))"`
  - Node.js: `node -e "const d = new Date(); const pad = (n) => String(n).padStart(2, '0'); console.log(d.getFullYear() + pad(d.getMonth()+1) + pad(d.getDate()) + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()))"`
  - Format: `YYYYMMDDHHMMSS` (e.g., `20260130143025` for January 30, 2026 at 14:30:25)
- The datestamp folder must be created if it doesn't exist.

## Workflow Execution

### Phase 1: Context Analysis & Validation Gate

**1. Ingest & Parse Inputs**
Analyze all provided context:
- **Design:** Figma URLs (extract `fileKey` & `nodeId`).
- **Specs:** API specifications, JSON schemas, User Stories.
- **Constraints:** Business rules, User flows.

**2. Figma Strategy**
- Identify all Figma links.
- **Node Discovery:** If a link contains a `node-id` (e.g., a Page or Main Frame), immediately use the `get_design_context` tool on that ID.
- **Component Mapping:** Parse the returned design context to identify specific child `node-id`s for the components required by the user (e.g., if the user needs a "Save Button", find the child node named "Button" inside the provided Frame and extract its ID).
- **CRITICAL:** If a generic link is provided without *any* `node-id`, ask the user for the specific frame/node link.

**3. Component Identification**
- Identify all components from provided artifacts (Figma designs, requirements, user stories, etc.)
- Document component names and their Figma node IDs for classification in Phase 2

### Phase 2: Task Breakdown Strategy

Generate tasks using **ONLY** the following allowed Action Verbs. See [task-breakdown-patterns.md](references/task-breakdown-patterns.md) for usage examples.

**Allowed Action Verbs List:**
1. `Implement style design tokens`
2. `Implement shared components`
3. `Implement feature components`
4. `Implement API Client`
5. `Implement msw mock data`
6. `Implement Page(Feature) using artifacts`

**Component Classification (MANDATORY):**

**MANDATORY:** Strictly analyze ALL components from provided artifacts and classify each as either **SHARED** or **FEATURE** before creating tasks.

**SHARED Components** (Generic, reusable UI primitives):
- Examples: `Button`, `Input`, `Modal`, `Table`, `Chart`, `Card`, `Dropdown`, `Checkbox`, `Radio`, `Tabs`, `Accordion`, `TextField`, `Select`, `DatePicker`, etc.
- These are generic, reusable components that can be used across multiple features
- These belong in shared component directories
- **Action Verb:** `Implement shared components`
- **Skill:** `ui-react-component-developer` (see Skill Mapping below)

**FEATURE Components** (Feature-specific implementations):
- Examples: `UsersTable`, `UsageChart`, `SaveButton`, `PerformanceChart`, `CreateWorkflowModal`, `ProductCard`, `OrderSummary`, `UserProfileCard`, etc.
- These are components tied to specific business logic/features
- These belong in feature-specific directories
- **Action Verb:** `Implement feature components`
- **Skill:** `ui-react-feature-developer` (see Skill Mapping below)

**Classification Rules:**
- If a component name is generic (e.g., "Chart", "Table", "Modal", "Button", "Input") → **SHARED**
- If a component name includes feature context (e.g., "UsersTable", "UsageChart", "SaveButton", "PerformanceChart", "CreateWorkflowModal") → **FEATURE**
- If a component is used across multiple unrelated features → **SHARED**
- If a component is specific to one feature/domain → **FEATURE**
- When in doubt, analyze the component's purpose: generic UI primitive → **SHARED**, business-specific logic → **FEATURE**

**Conditional Task Creation:**

**MANDATORY:** Only create tasks when there is actual work to be done. Verify existing implementations before creating tasks:
- If all design tokens are already implemented → **DO NOT** create `Implement style design tokens` task
- If all SHARED components are already implemented → **DO NOT** create task for `ui-react-component-developer`
- If all FEATURE components are already implemented → **DO NOT** create task for `ui-react-feature-developer`
- If no API integration needed → **DO NOT** create API Client or MSW tasks
- If only components are needed (no pages/features) → **DO NOT** create `Implement Page(Feature) using artifacts` task

**Skill Assignment Rules:**

Each task must be assigned to exactly one skill. The skill determines which specialized agent will implement the task.

**Skill Mapping:**
- **`ui-react-design-token-developer`**: `Implement style design tokens`
- **`ui-react-component-developer`**: `Implement shared components` (SHARED components only)
- **`ui-react-feature-developer`**: `Implement feature components` (FEATURE components only), `Implement API Client`, `Implement Page(Feature) using artifacts`
- **`ui-msw-developer`**: `Implement msw mock data`

**Strategy per Verb:**

**1. `Implement style design tokens` (Blocker)**
- **Scope:** Collect Figma URLs only.
- **Rule:** The `Requirements` field must contain **ONLY** the list of Figma URLs.
- **Skill:** `ui-react-design-token-developer`
- **Conditional Creation:** See Conditional Task Creation section above.

**2. `Implement shared components`** (SHARED components only)
- **Scope:** Define visual states (hover, active) and functional behavior (clickable, inputs) based on Figma. Extract and provide Figma link per component according to nodeId.
- **Rule:** Do not describe code (props, files). Describe the **Business Requirement** (e.g., "Must display user avatar") and **Artifact Usage** (e.g., "Use design tokens from Task 1").
- **Component Classification:** Classify each component as **SHARED** or **FEATURE** using the Component Classification section above. Assign tasks to the appropriate skill per Skill Mapping.
- **Grouping Strategy:** Group by Skill AND Figma File. Create exactly ONE task per skill per unique Figma file for SHARED components.
- **Conditional Creation:** See Conditional Task Creation section above.

**3. `Implement feature components`** (FEATURE components only)
- **Scope:** Same as `Implement shared components` but for FEATURE components. Define visual states and functional behavior based on Figma. Extract and provide Figma link per component according to nodeId.
- **Rule:** Do not describe code (props, files). Describe the **Business Requirement** and **Artifact Usage** (e.g., "Use design tokens from Task 1", "Use shared components from Task 2").
- **Component Classification:** FEATURE components only. Assign to `ui-react-feature-developer`.
- **Grouping Strategy:**
  - **Group by Skill AND Figma File:** Create exactly ONE task per skill per unique Figma file.
  - If components from the same Figma file belong to different skills (SHARED vs FEATURE), create separate tasks.
  - Example: If Figma File A has both `Button` (SHARED) and `UsersTable` (FEATURE), create:
    - Task 2: `Implement shared components` - SHARED components from File A (Skill: `ui-react-component-developer`)
    - Task 3: `Implement feature components` - FEATURE components from File A (Skill: `ui-react-feature-developer`)
- **Conditional Creation:** See Conditional Task Creation section above.
- **Dependency Handling:** If FEATURE components depend on SHARED components, ensure proper task ordering (SHARED components must be implemented before FEATURE components).

**4. Data Layer (`Implement msw mock data` / `Implement API Client`)**
- **Scope:** Provide the Source of Truth ONLY.
- **Rule:** The `Requirements` field must contain **ONLY** the API Spec Link (if file) OR the API Spec Text/JSON (if provided in chat). No instructions.
- **Skill:**
  - `Implement API Client` → `ui-react-feature-developer`
  - `Implement msw mock data` → `ui-msw-developer`
- **Grouping:** Group all API Client tasks together. Group all MSW mock data tasks together (one task per skill).
- **Conditional Creation:** See Conditional Task Creation section above.

**5. `Implement Page(Feature) using artifacts`**
- **Scope:** Define the User Flow and assembly logic.
- **Rule:** Strictly mandate the usage of components, tokens, and API clients defined in previous tasks.
- **Skill:** `ui-react-feature-developer`
- **Grouping:** One task per page/feature.
- **Conditional Creation:** See Conditional Task Creation section above.

### Phase 3: Plan Generation

**1. Generate Datestamp**
- Execute datestamp generation command per Datestamp Generation section in Configuration Variables above.

**2. Create Folder Structure**
- Create directory path: `.sdlc-cgen/ui/plans/[datestamp]/` (relative to workspace root)
- Ensure all parent directories exist (create if needed).

**3. Create Plan File**
- Create file at: **`.sdlc-cgen/ui/plans/[datestamp]/PLAN_IMPLEMENTATION.md`** (relative to workspace root)

**Content Rules:**
1.  **Template:** **MANDATORY** - Strictly follow the structure in [plan-template.md](references/plan-template.md). This reference must NOT be omitted and must be strictly followed.
2.  **Format:** Standard Markdown with checkable lists `- [ ]`.
3.  **Strict Task Structure:** Every task must include `Context`, `Requirements` (Business Logic + Artifact Links), `Dependency`, and `Skill`. Follow the patterns defined in [task-breakdown-patterns.md](references/task-breakdown-patterns.md).
4.  **Task Grouping:** Group tasks by skill. All tasks with the same skill should be grouped together. If a component blocks another component, create separate tasks but maintain skill grouping.
5.  **Component Classification:** Clearly indicate in the task description whether components are SHARED or FEATURE-driven. For SHARED components, explicitly state "SHARED components" in the task title or requirements.

### Phase 4: Finalization

1.  Save the file to `.sdlc-cgen/ui/plans/[datestamp]/PLAN_IMPLEMENTATION.md` (relative to workspace root).
2.  **Output Message:**
  * Output **ONLY** the following string:
    `Implementation plan was created: .sdlc-cgen/ui/plans/[datestamp]/PLAN_IMPLEMENTATION.md`

## Critical Rules

**⚠️ MANDATORY REFERENCES:**
- **ALWAYS** consult [task-breakdown-patterns.md](references/task-breakdown-patterns.md) when generating task breakdowns.
- **ALWAYS** strictly follow [plan-template.md](references/plan-template.md) when creating the implementation plan file.
- **NEVER** omit or deviate from the reference files - they are mandatory and must be strictly followed.

**🔍 MANDATORY COMPONENT ANALYSIS:**
- **ALWAYS** follow Component Classification and Conditional Task Creation sections in Phase 2

**❓ USER QUESTIONS:**
- **ALWAYS** use AskUserQuestion when asking the user for clarification, missing information, or decisions — never ask in plain text only.

**🚫 NEVER:**
- **Never** include technical "how-to" instructions (e.g., "create file," "use useState," "write unit test").
- **Never** guess requirements; if Figma/Specs are missing, stop and ask.
- **Never** omit the explicit instruction to use artifacts (tokens, components) from previous steps.
- **Never** use action verbs other than the 6 allowed phrases.
- **Never** skip reading or following the reference files.
- **Never** create tasks for skills when there's no work to be done (see Conditional Task Creation section in Phase 2).

## Required References

**⚠️ CRITICAL: All references below are MANDATORY and must be strictly followed. They must NOT be omitted.**

### [task-breakdown-patterns.md](references/task-breakdown-patterns.md)
Examples showing how to write Business-focused requirements and strictly formatted API tasks. **This reference must be consulted when generating task breakdowns.**

### [plan-template.md](references/plan-template.md)
The mandatory markdown template structure. **This reference must be strictly followed when creating the implementation plan file.**
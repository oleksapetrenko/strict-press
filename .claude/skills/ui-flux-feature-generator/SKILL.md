---
name: ui-flux-feature-generator
description: Implement complete UI features and pages using the Flux design system. Use when building Flux-based features requiring pages, routes, API integration, forms, state management, or multiple components. Enforces Flux component usage, TypeScript, accessibility, and code quality.
---

# UI Flux Feature Generator

## Overview

Use this skill when you need to implement complete UI features that use the **Flux design system** (Flux web components / React wrappers): multiple components, API integration, form handling, routing, state management, or complex business logic. It follows the same structured workflow as the React feature developer, with mandatory use of Flux components. Flux context comes from the **flux skill** or local **flux/references/**. When Figma is provided, **component-level nodes** are implemented by delegating to **ui-flux-figma-generator**; this skill then composes pages, routes, API, and state. It ensures adherence to project specifications (PROJECT_SPEC.MD, FOLDER.md) and all rules in the reference files.

## Scope

This skill implements complete UI features with **Flux** components: pages, routes, components, hooks, API integration, forms, and state management. All UI primitives (buttons, inputs, cards, dialogs, etc.) must come from Flux per the flux skill or local flux/references/. **Figma-derived components** (one Figma node → one React component) are produced by **ui-flux-figma-generator**; this skill orchestrates which nodes to delegate and then wires them into the feature.

## Workflow

**CRITICAL RULE**: When this skill is invoked, you MUST immediately create the following tasks (TODO) structure.

1. **Task 1 - PREPARE**: Learn rules and create rules file if missing
2. **Task 2 - ANALYZE**: Analyze requirements, project structure, and design context
3. **Task 3 - DESIGN**: Design feature architecture and plan implementation (Flux components)
4. **Task 4 - IMPLEMENT**: Create feature files following design
5. **Task 5 - REFACTOR**: Apply code quality standards and optimize
6. **Task 6 - RULES VALIDATION**: Spawn common-task-validator
7. **Task 7 - CODE QUALITY VALIDATION**: Spawn node-code-quality-validator
8. **Task 8 - TEST IMPLEMENTATION**: Run browser-based E2E validation using ui-browser-validator

### Task 1 - PREPARE

**Purpose**: Learn rules and create rules file if missing.

**How to execute**:
- Check if `.sdlc-cgen/ui/skill-rules/ui-flux-feature-generator/rules.md` exists
- If not: read reference files, extract rules into table (Counter | Rule Name), create the file. Create `skill-rules/ui-flux-feature-generator/` directory if needed.
- Reference files: [flux.md](references/flux.md), [critical-rules.md](references/critical-rules.md), [typescript.md](references/typescript.md), [react.md](references/react.md), [styling.md](references/styling.md), [accessibility.md](references/accessibility.md), [error-handling.md](references/error-handling.md), [performance.md](references/performance.md), [testing.md](references/testing.md), [api-integration.md](references/api-integration.md), [quality-gates.md](references/quality-gates.md)
- **Flux UI rules (same as ui-flux-figma-generator)**: For any Flux UI this skill writes (buttons, cards, icons, layout, forms), use the same rules as **ui-flux-figma-generator**. If `.sdlc-cgen/ui/skill-rules/ui-flux-figma-generator/rules.md` exists (compiled by that skill; path is relative to the frontend project root), load it and apply those rules to Flux usage in pages/layout. Otherwise load that skill's references (flux-components.md, flux-icons.md, styling.md, component-patterns.md, critical-rules.md from ui-flux-figma-generator) so Flux usage is consistent with generated components.
- Rules file format: markdown table with Counter and Rule Name columns (see [feature-rules-tracking-template.md](assets/feature-rules-tracking-template.md))
- Use this rules file path throughout all tasks

**Next Step**: Proceed to Task 2.

### Task 2 - ANALYZE

**Purpose**: Analyze requirements, project structure, and design context.

**CRITICAL RULES:**
- You MUST STRICTLY FOLLOW all rules from the rules file
- **Figma:** When a Figma link is provided, if Figma MCP is not available or there are errors with Figma tools, STOP IMMEDIATELY and inform the user. Do not proceed with implementation.

**How to execute**:
- Read `PROJECT_SPEC.MD` when present
- Read `FOLDER.md`
- Load Flux context from flux skill or local flux/references/
- Read feature requirements from the user request
- When a Figma URL is provided: use Figma MCP to extract design context for Tasks 3 and 4
- **Figma-derived components**: Identify which Figma nodes (frames/components) should become standalone React components. For each: record node id (and optionally name), intended export path per FOLDER.md. These will be implemented by **ui-flux-figma-generator** in Task 4.
- List feature scope: pages, components (Flux-based; which are Figma-derived vs which are thin wrappers/layout), hooks
- List integration points: API endpoints, state (local vs global), routes
- **Mock strategy (when feature uses API)**: If the feature will call backend/API and demo/dev mocks are needed, record it (user preference: MSW or static-only if specified). In Task 4 invoke **msw-mock-data** or **ui-msw-developer** to add handlers/fixtures; this skill implements the API layer and wires the UI to it.
- List required hooks, utilities, and shared types
- Record state placement: which data is local, which is global

**Next Step**: Proceed to Task 3 after analysis is complete.

### Task 3 - DESIGN

**Purpose**: Design feature architecture and plan implementation following all rules (Flux-first).

**CRITICAL RULES:**
- You MUST STRICTLY FOLLOW all rules from the rules file
- Use Flux components for all UI primitives; do not introduce custom design system components

**How to execute**:
- Read all rules from the rules file and apply them during design
- When Figma was provided: use design context from Task 2 (screenshots, layout, tokens); do not re-fetch Figma MCP
- For each **Figma-derived component** from Task 2: plan "Implement via ui-flux-figma-generator (Figma URL + node id); output path per FOLDER.md". These components will be generated in Task 4 before wiring the feature.
- Define pages, routes, components (Figma-derived + layout/wrapper components), and hooks
- Define component hierarchy and composition using Flux components
- When API integration is required: define API layer structure
- When forms are required: define form handling and validation (Flux form components)
- Match file structure to existing project layout (per FOLDER.md or project conventions)
- When adding a package: propose installation with alternatives; do NOT install without user approval

**Next Step**: Proceed to Task 4 after design is complete.

### Task 4 - IMPLEMENT

**Purpose**: Create feature files following design and all rules (Flux components).

**CRITICAL RULES:**
- You MUST STRICTLY FOLLOW all rules from the rules file
- Use Flux components per flux skill or local flux/references/; for Flux UI (buttons, cards, icons, layout) follow the same rules as ui-flux-figma-generator (its rules table or references); fix Lit/class-field shadowing if it appears

**How to execute**:

1. **Figma-derived components** (when Task 2/3 identified any):
   - For each planned Figma-derived component: invoke **ui-flux-figma-generator** (or spawn a sub-agent with that skill). Provide: Figma file URL, node id (and optionally parent/panel context if the skill expects it), output directory per FOLDER.md (e.g. feature folder or `shared/components/ui/`).
   - Wait for each component to be generated and validated (bootstrap, map, implement, refactor, rules, browser per ui-flux-figma-generator).
   - Do not re-implement these components manually; import and use the generated files.

2. **Feature implementation**:
   - Read all rules from the rules file and apply them during implementation
   - When Figma was provided: use design context from Task 2 for implementation (and use the components produced in step 1)
   - **Data/mock** (when feature uses API and mocks are needed for demo/dev): Invoke **msw-mock-data** or **ui-msw-developer** skill. Provide: API endpoints and types from Task 2/3 design, frontend project path. After the skill completes, ensure the app (or Storybook) uses the mock setup; wire pages to the API layer. If no mocks are needed (real API only), implement the API layer and wire the UI to it.
   - Create pages, routes, layout/wrapper components (with Flux), hooks, API layer, and forms per the design from Task 3; import Figma-derived components where designed
   - Add JSDoc for every exported component, hook, and public function

**Next Step**: Proceed to Task 5 after implementation is complete.

### Task 5 - REFACTOR

**Purpose**: Apply code quality standards and optimize structure following all rules.

**CRITICAL RULES:**
- You MUST STRICTLY FOLLOW all rules from the rules file

**How to execute**:
- Read all rules from the rules file and apply them during refactoring
- Check each rule against the implementation; fix any violation

**Next Step**: Proceed to Task 6 after refactoring is complete.

### Task 6 - RULES VALIDATION

**Purpose**: Verify all rules were followed.

**How to execute**:

1. **Collect changed files list**:
   - Identify all files that were created or modified during implementation (Task 4)
   - Create a list of file paths relative to project root
   - Include feature files, component files, hook files, API files, type files, style files, and test files

2. **Spawn sub-agent**:
   ```
   Use Task tool with subagent_type="general-purpose"
   ```
   - Do not pass any context, sub-agent should start with clean context.

   **Sub-agent prompt template**:
   ```
   Using common-task-validator skill. Validate files against rules table.

   **MANDATORY**: When using the common-task-validator skill, you MUST follow all rules and workflows defined in that skill.

   Validate files:
   [PROVIDE LIST OF CHANGED FILES - one per line with full paths]

   Rules table: .sdlc-cgen/ui/skill-rules/ui-flux-feature-generator/rules.md
   ```

3. **Process validation results**:
   - Receive validation summary from sub-agent
   - If issues found, fix them immediately
   - Re-run validation sub-agent until zero errors

**Next Step**: Proceed to Task 7 after rules validation passes.

### Task 7 - CODE QUALITY VALIDATION

**Purpose**: Run type-check, lint, format, and test on the project.

**How to execute**:

1. **Collect changed files list** (same as Task 6)

2. **Spawn sub-agent**:
   ```
   Use Task tool with subagent_type="general-purpose"
   ```
   - Do not pass any context, sub-agent should start with clean context.

   **Sub-agent prompt template**:
   ```
   Using node-code-quality-validator skill. Validate the project.

   **MANDATORY**: When using the node-code-quality-validator skill, you MUST follow all rules and workflows defined in that skill.

   Target: [PROJECT_DIR - path to package.json, e.g. ./frontend or .]

   **CRITICAL**: Validate only changed files: [PROVIDE LIST OF CHANGED FILES]
   ```

3. **Process validation results**:
   - Receive validation summary from sub-agent
   - If issues found, fix them immediately
   - Re-run validation sub-agent until zero errors

**Next Step**: Proceed to Task 8 after code quality validation passes.

### Task 8 - TEST IMPLEMENTATION

**Skip condition**: If the prompt says to "skip TEST IMPLEMENTATION", "skip Task 8", "do not run browser validation", or similar—skip this task entirely and proceed to Final steps.

**Purpose**: Run browser-based E2E validation to verify the implemented feature passes all requirements, passes Figma design validation when Figma is available, renders correctly, and has no console errors.

**CRITICAL RULES:**
- The implementation MUST pass all requirements (required sections, elements, layout from the implementation plan and user request).
- When Figma links were provided: the implementation MUST pass Figma design comparison. Do not proceed to Final steps until Figma validation passes.
- Zero blocking issues is required. Fix and re-run until all requirements, Figma (when applicable), and console checks pass.

**How to execute**:

1. **Spawn sub-agent for browser testing**:
   ```
   Use Task tool with subagent_type="general-purpose"
   ```
   - Do not pass any context; sub-agent should start with clean context.

2. **Sub-agent prompt template**:
   ```
   Using ui-browser-validator skill. Validate the implemented UI feature.

   **MANDATORY**: When using the ui-browser-validator skill, you MUST follow all rules and workflows defined in that skill. Following skill rules and workflows is MANDATORY and non-negotiable.

   **Project root**: [ABSOLUTE_PATH_TO_FRONTEND_OR_PROJECT_ROOT]

   **Routes to validate**: [LIST OF ROUTES IMPLEMENTED - e.g. /, /dashboard, /settings - one per line]

   **Requirements** (from implementation plan and user request): [LIST ALL REQUIRED SECTIONS, ELEMENTS, LAYOUT - e.g. main heading, form submit button, data table, sidebar, header - or "per design" when Figma provided. The implementation MUST pass all requirements.]

   **Figma links** (if provided in original request): [PASTE ALL FIGMA URLs FOR DESIGN COMPARISON - or "None" if no Figma design was provided. When Figma is provided, the implementation MUST pass Figma design validation.]
   ```

3. **Process browser test results**:
   - **Success** (zero blocking issues, all requirements met, Figma validation passed when applicable): Proceed to Final steps.
   - **Error** (blocking issues, missing requirements, or Figma design discrepancies):
     1. Fix each blocking issue in the implementation.
     2. Re-run Task 8 (spawn sub-agent again).
     3. If zero blocking issues and all requirements/Figma pass → proceed to Final steps.
     4. If blocking issues persist after fixes: report the remaining issues to the user; do NOT proceed to Final steps; do NOT mark feature as complete. Output: `Browser test failed. [X] blocking issues remain. [List issues].`
   - Non-blocking issues (e.g. warnings): log and optionally fix; do not block completion.

4. **Final steps** (when Task 6 and Task 7 succeeded, and Task 8 succeeded or was skipped per prompt):
   - Output: `Feature was implemented successfully.`

## Quick Reference Checklist

- [ ] Rules file learned/created (Task 1)
- [ ] Feature requirements analyzed and design context retrieved (incl. Flux; Figma-derived components listed when Figma provided)
- [ ] Feature architecture designed (pages, routes, Flux components, hooks; Figma nodes assigned to ui-flux-figma-generator)
- [ ] Figma-derived components generated via ui-flux-figma-generator (when applicable)
- [ ] Feature files created following design and all rules from rules file
- [ ] Rules validation completed with common-task-validator skill
- [ ] Code quality validation completed with node-code-quality-validator skill
- [ ] All validation issues resolved
- [ ] Sub-agent browser testing completed with ui-browser-validator skill
- [ ] All requirements passed (sections, elements, layout)
- [ ] Figma design validation passed (when Figma was provided)
- [ ] All blocking browser test issues resolved

---

## Example Invocation

**To trigger the feature generator, the prompt should include:**

1. **Skill reference** — e.g. `@ui-flux-feature-generator` or "using ui-flux-feature-generator".
2. **What to implement** — clear description of the feature: name, scope (pages, main flows), and optionally user story or requirements (e.g. "Patient Health Record panel with ribbon, nav, and detail sections").
3. **Figma (optional)** — if the UI is from Figma, provide the **Figma file URL** and, if known, which **node IDs** should become standalone components (otherwise the skill will identify them in ANALYZE).
4. **Frontend / project path** — where the app lives, e.g. `pms-cloud/outcomes-pms-frontend` or absolute path to the frontend root (so the skill can read FOLDER.md, PROJECT_SPEC.MD, and create files).
5. **Optional**: link to requirements doc, API spec, or "basic mock vs MSW" preference if you want to fix it upfront.

**Minimal example:**

```
@ui-flux-feature-generator

Implement the Patient Health Record feature: ribbon section, nav tabs, and detail content. Use Flux components. Follow FOLDER.md.

Figma: https://www.figma.com/design/ABC?node-id=1516-24510
Frontend: pms-cloud/outcomes-pms-frontend
```

**With API and mock choice:**

```
@ui-flux-feature-generator

Implement the Dashboard feature (us-0): app layout with sidebar, header, and main area. Flux only. Integrate with API endpoints from openapi.spec.yaml. Use MSW for demo data.

Frontend: pms-cloud/outcomes-pms-frontend
Specs: outcomes-artifacts/specs/arch.spec.md, outcomes-artifacts/specs/ba.spec.md
```

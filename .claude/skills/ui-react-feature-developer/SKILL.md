---
name: ui-react-feature-developer
description: Implement complete UI features and pages following project conventions. Enforces TypeScript, accessibility, performance, and code quality standards. Use when building features requiring pages, routes, API integration, forms, state management, or multiple components. Use when user says "build a page", "create a feature", "implement a dashboard", "add a settings page", "create the login flow", or "implement this screen from Figma". Do NOT use for individual design-system components (use ui-react-component-developer). Do NOT use for design tokens (use ui-react-design-token-developer). Do NOT use for project scaffolding (use ui-project-initializer).
compatibility: Requires Claude Code with file system access, Bash execution, and sub-agent support. Figma MCP server required when Figma links are provided. agent-browser required for Task 5 browser validation.
metadata:
  version: 2.1
  category: ui-development
  tags: [react, feature, pages, routing, api-integration, forms, state-management]
---

# UI React Feature Developer

## Overview

Use this skill when you need to implement complete UI features that involve multiple components working together, API integration, form handling, routing, state management, or complex business logic. It follows a structured workflow ensuring adherence to project specifications (PROJECT_SPEC.MD, FOLDER.md) and all rules in the reference files.

**Scope**: This skill implements complete UI features including pages, routes, components, hooks, API integration, forms, and state management.

**Co-skills**: This skill depends on and invokes:
- `common-quality-enhancer` — for rules-based code refactoring (Task 3)
- `ui-browser-validator` — for browser-based E2E validation (Task 5)

## Critical Prerequisites

- **Figma MCP**: If a Figma link is provided but Figma MCP is not configured, STOP immediately and ask the user to configure the Figma MCP server. Do not proceed.
- **PROJECT_SPEC.MD**: If `PROJECT_SPEC.MD` does not exist in the project root, STOP immediately and ask the user to run the `ui-project-analyzer` skill first. Do not proceed without it.
- **Rules**: You MUST STRICTLY FOLLOW all rules from [rules.md](references/rules.md) in every task.
- **Prerequisites**: Before starting, validate that `package.json` and `node_modules/` exist, and ensure `.sdlc-cgen/` output directories are created (see Task 1, Step 0).

## Workflow

**CRITICAL RULE**: When this skill is invoked, you MUST immediately create the following tasks (TODO) structure.

1. **Task 1 - DESIGN**: Analyze requirements, project structure, design context, and design feature architecture
2. **Task 2 - IMPLEMENT**: Create feature files following design
3. **Task 3 - QUALITY REVIEW**: Spawn common-quality-enhancer with files and rules to refactor files
4. **Task 4 - CODE QUALITY VALIDATION**: Run type-check, lint, format, and unit tests directly
5. **Task 5 - BROWSER VALIDATION**: Run browser-based E2E validation using ui-browser-validator

### Task 1 - DESIGN

**Purpose**: Analyze requirements, project structure, and design context; then design feature architecture and produce a design document that Task 2 will strictly follow.

**How to execute**: Follow [requirements-reading.md](references/requirements-reading.md) steps 0–7 in order.

**Validation gate**: Design document must contain all required sections (verified in Step 7) before proceeding.

**Next Step**: Proceed to Task 2 after design document is complete and validated.

### Task 2 - IMPLEMENT

**Purpose**: Create feature files following the design document from Task 1.

**How to execute**:
- Read [rules.md](references/rules.md) and apply during implementation
- Implement every item in the design document's Implementation Checklist (§12) — do not deviate from the plan
- Use Figma design context for visuals (layout, colors, spacing, typography); if context is lost from the conversation window, call Figma MCP again to retrieve it
- Requirements define behavior only — scope, flows, interactions come from requirements text

**Validation gate**: All checklist items in §12 must be addressed.

**Next Step**: Proceed to Task 3 after implementation is complete.

### Task 3 - QUALITY REVIEW

**Purpose**: Review and refactor changed files against rules.

**How to execute**: Follow [quality-review.md](references/quality-review.md) steps 1–3 in order.

**Validation gate**: Sub-agent must report successful refactoring (max 3 attempts).

**Next Step**: Proceed to Task 4 after quality review is complete.

### Task 4 - CODE QUALITY VALIDATION

**Purpose**: Run type-check, lint, format, and unit tests. Do NOT build or run the application.

**How to execute**: Follow [code-quality-validation.md](references/code-quality-validation.md) steps 1–4 in order.

**Validation gate**: All checks must pass (max 3 fix-and-rerun cycles).

**Next Step**: Proceed to Task 5 after code quality validation passes.

### Task 5 - BROWSER VALIDATION

**Purpose**: Run browser-based E2E validation to verify the implemented feature passes all requirements, passes Figma design validation when Figma is available, renders correctly, and has no console errors.

**How to execute**: Follow [browser-validation.md](references/browser-validation.md) steps 1–3 and Final steps in order.

**Validation gate**: Zero blocking issues (max 3 validation runs).

## Examples

### Example 1: Feature from requirements + Figma

**User says**: "Implement the dashboard page from this Figma design: [link]. Requirements: show user stats, recent activity list, and a quick-action sidebar."

**Actions**:
1. Task 1: Read requirements, fetch Figma design context, read PROJECT_SPEC.MD, design page architecture, write design document
2. Task 2: Implement DashboardPage, StatsSection, ActivityList, QuickActionSidebar, hooks, API client
3. Task 3: Spawn quality enhancer to refactor against rules
4. Task 4: Run type-check, lint, format, tests
5. Task 5: Spawn browser validator to verify rendering and Figma compliance

**Result**: Complete dashboard feature with all components, API integration, tests, and validated against design.

### Example 2: Feature from requirements only

**User says**: "Build a settings page with profile editing and password change forms."

**Actions**:
1. Task 1: Derive scope from requirements, identify forms/validation needs, design architecture
2. Task 2: Implement SettingsPage, ProfileForm, PasswordForm, validation schemas, API hooks
3. Task 3–5: Quality review, code validation, browser validation

**Result**: Complete settings feature following project conventions.

## Troubleshooting

### Figma MCP not configured
**Error**: Figma link provided but MCP tools unavailable.
**Solution**: Ask user to configure Figma MCP server in Claude settings. Do not proceed without it.

### PROJECT_SPEC.MD missing
**Error**: No PROJECT_SPEC.MD found in project root.
**Solution**: STOP and ask the user to run the `ui-project-analyzer` skill first. Do not proceed without PROJECT_SPEC.MD — it defines the project's styling system, token format, folder structure, and tooling conventions that this skill depends on.

### Design tokens not found
**Warning**: Figma design uses values with no matching project token.
**Solution**: Create the missing tokens following the project's existing token system and conventions defined in PROJECT_SPEC.MD. Place tokens in the project's designated token files — never inline in components.

### Sub-agent fails to complete
**Error**: Quality enhancer or browser validator sub-agent returns errors or does not complete.
**Solution**: Review error output, apply manual fixes, retry (max 3 attempts). After 3 failures, present issues to user for decision.

### Code quality checks fail repeatedly
**Error**: Type-check, lint, or tests fail after 3 fix cycles.
**Solution**: Present remaining issues to user. Output list of failures and ask: fix manually, accept as-is, or adjust scope.

## Error Handling

- **Missing prerequisites**: Step 0 of Task 1 checks for package.json, node_modules, PROJECT_SPEC.MD, and creates .sdlc-cgen directories. If PROJECT_SPEC.MD is missing, the workflow stops and directs the user to run ui-project-analyzer first. If package.json or node_modules are missing, it stops and asks the user.
- **Missing design sections**: Step 7 of Task 1 validates the design document has all required sections before implementation begins.
- **Task failures**: Every task has a validation gate with a maximum retry count. If a task cannot pass after retries, the workflow stops and escalates to the user — it never silently continues.
- **User approval**: Package installation, scope decisions, and unresolvable issues always require explicit user approval via AskUserQuestion.

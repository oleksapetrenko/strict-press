---
name: ui-react-component-developer
description: Implement React design system components following project conventions. Use when creating shared UI components, reusable components, or design system primitives. Creates component files with TypeScript, styling, accessibility, and tests.
metadata:
  version: 2.1
  category: ui-development
  tags: [react, components, design-system]
---

# UI React Component Developer

## Overview

Use this skill when you need to implement React design system components—reusable UI primitives like buttons, inputs, modals, tables, and other shared components. It follows a structured workflow that ensures components adhere to project conventions, use design tokens for styling, implement accessibility standards, include proper TypeScript types, and follow code quality standards.

**Scope**: This skill ONLY creates component files (component, styles, types, unit tests IF package installed and configured, Storybook stories IF package installed and configured) using existing design tokens. It does NOT create demo pages, routes, or modify existing application pages.

## Workflow

**CRITICAL RULE**: When this skill is invoked, you MUST immediately create the following tasks (TODO) structure.

**FIGMA MCP PREREQUISITE**: If a Figma link is provided but Figma MCP is not configured, STOP immediately and ask the user to configure the Figma MCP server. Do not proceed.

1. **Task 1 - DESIGN**: Design component API and plan structure
2. **Task 2 - IMPLEMENT**: Create component files following design
3. **Task 3 - QUALITY REVIEW**: Spawn common-quality-enhancer with files and rules to refactor files
4. **Task 4 - CODE QUALITY VALIDATION**: Run type-check, lint, format, and unit tests directly

### Task 1 - DESIGN

**Purpose**: Design component API and plan structure following all rules. Produce a design document that Task 2 will strictly follow.

**How to execute**: Follow [requirements-reading.md](references/requirements-reading.md) steps 1–6 in order.

**Next Step**: Proceed to Task 2 after design document is complete.

### Task 2 - IMPLEMENT

**Purpose**: Create component files following the design document from Task 1.

**How to execute**: 
- Read [rules.md](references/rules.md) and apply during implementation
- Implement every item in the design document's Implementation Checklist (§10) — do not deviate from the plan

**Next Step**: Proceed to Task 3 after implementation is complete.

### Task 3 - QUALITY REVIEW

**Purpose**: Review and refactor changed files against rules.

**How to execute**: Follow [quality-review.md](references/quality-review.md) steps 1–2 in order.

**Next Step**: Proceed to Task 4 after quality review is complete.

### Task 4 - CODE QUALITY VALIDATION

**Purpose**: Run type-check, lint, format, and unit tests. Do NOT build or run the application.

**How to execute**: Follow [code-quality-validation.md](references/code-quality-validation.md) steps 1–4 in order.

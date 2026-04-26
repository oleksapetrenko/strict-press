---
name: ui-react-design-token-developer
description: Extract design tokens from Figma designs and implement according to project standards. Use when converting Figma designs to CSS variables, TypeScript constants, or token files. Extracts colors, typography, spacing, borders, shadows from Figma variables, design context, and assets.
metadata:
  version: 2.1
  category: ui-development
  tags: [figma, design-tokens, css-variables]
---

# UI React Design Token Developer

## Overview

Use this skill when you need to extract design tokens from Figma designs and implement them in your project. It retrieves tokens from Figma variables, design context, and assets (SVG, images), then saves them in the appropriate format based on your project structure (CSS variables, TypeScript constants, JSON, SCSS, or Tailwind config). The skill follows project conventions, handles token prioritization when multiple sources exist, and includes proper documentation for token usage.

**Scope**: This skill extracts design tokens from Figma designs and saves them according to project technical standards. It does NOT create demo pages, routes, Storybook stories, or modify existing application pages. It ONLY creates or updates token files using existing project conventions.

## Workflow

**CRITICAL RULE**: When this skill is invoked, you MUST immediately create the following tasks (TODO) structure.

**FIGMA MCP PREREQUISITE**: If a Figma link is provided but Figma MCP is not configured, STOP immediately and ask the user to configure the Figma MCP server. Do not proceed.

1. **Task 1 - DESIGN**: Analyze project structure and plan token extraction
2. **Task 2 - IMPLEMENT**: Extract Figma data, parse assets, write tokens to files
3. **Task 3 - QUALITY REVIEW**: Spawn common-quality-enhancer with files and rules to refactor files
4. **Task 4 - CODE QUALITY VALIDATION**: Run type-check, lint, format directly

### Task 1 - DESIGN

**Purpose**: Analyze project structure and plan token extraction and format.

**How to execute**: Follow [requirements-reading.md](references/requirements-reading.md) steps 1–6 in order.

**Next Step**: Proceed to Task 2 after design document is complete.

### Task 2 - IMPLEMENT

**Purpose**: Extract tokens from Figma, parse assets, merge by priority, and write to files.

**How to execute**:
- Read [rules.md](references/rules.md) and apply during implementation
- Follow [figma-implementation.md](references/figma-implementation.md) steps 1–3 in order
- Implement every item in the design document's Implementation Checklist (§6) — do not deviate from the plan

**Next Step**: Proceed to Task 3 after implementation is complete.

### Task 3 - QUALITY REVIEW

**Purpose**: Review and refactor changed files against rules.

**How to execute**: Follow [quality-review.md](references/quality-review.md) steps 1–2 in order.

**Next Step**: Proceed to Task 4 after quality review is complete.

### Task 4 - CODE QUALITY VALIDATION

**Purpose**: Run type-check, lint, format. Do NOT build or run the application.

**How to execute**: Follow [code-quality-validation.md](references/code-quality-validation.md) steps 1–4 in order.

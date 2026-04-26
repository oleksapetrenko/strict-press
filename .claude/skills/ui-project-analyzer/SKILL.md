---
name: ui-project-analyzer
description: Analyze frontend projects and generate PROJECT_SPEC.MD documenting tech stack, frameworks, tools, and configurations. Use when user says "analyze project", "document tech stack", "generate PROJECT_SPEC", "understand project technologies", or "what technologies does this project use". Does NOT use for modifying existing projects or adding features.
metadata:
  version: 2.1
  category: documentation
  tags: [project-analysis, tech-stack, documentation]
---

# UI Project Analyzer

## Overview

Analyzes frontend projects and generates comprehensive technical documentation in PROJECT_SPEC.MD. Reads configuration files, analyzes dependencies, and documents the complete tech stack including frameworks, build tools, testing tools, quality tools, styling approaches, and development setup.

**Scope**: Analyzes project structure and generates PROJECT_SPEC.MD. Does not modify code, add dependencies, or scaffold projects.

**ALWAYS** use AskUserQuestion when asking the user for clarification, missing information, or decisions — never ask in plain text only.

---

## Workflow Structure

**CRITICAL RULE**: Upon invocation, the agent MUST immediately generate a task (TODO) list following this exact sequence:

1. **Task 1 - VALIDATE**: Check PROJECT_SPEC.MD does not exist; identify project root
2. **Task 2 - READ**: Read core configuration files from project root
3. **Task 3 - ANALYZE**: Analyze tech stack and project structure
4. **Task 4 - GENERATE**: Generate PROJECT_SPEC.MD from template
5. **Task 5 - OUTPUT**: Confirm completion and summarize findings

---

### Task 1: VALIDATE

**Reference:** [config-files.md](references/config-files.md)

**Execution**:
- **CRITICAL STRICT RULE**: If PROJECT_SPEC.MD exists in project root directory, DO NOT PROCEED. STOP EXECUTION.
- Determine project root: user-provided path, current directory with `package.json`, or ask user if ambiguous

**Next Step**: Proceed to Task 2.

---

### Task 2: READ

**Reference:** [config-files.md](references/config-files.md)

**Execution**: Read `package.json` first. Then read available config files (tsconfig, vite/webpack, eslint, prettier, tailwind, vitest/jest/playwright). Use Glob to discover: `*.config.js`, `*.config.ts`, `.eslintrc.*`. Detect package manager from lock files.

**Next Step**: Proceed to Task 3.

---

### Task 3: ANALYZE

**Reference:** [tech-detection-guide.md](references/tech-detection-guide.md)

**Execution**: Identify main framework, build tool, language/type system, styling, testing, quality tools, and additional tools (state, routing, forms, HTTP). Extract versions from package.json. Examine directory structure (src/, app/, pages/, public/, tests/). Generate tree representation (limit depth 2-3 levels). Identify patterns: monorepo, component library, micro-frontend, SSR.

**Next Step**: Proceed to Task 4.

---

### Task 4: GENERATE

**References:** [template-mapping.md](references/template-mapping.md), [assets/PROJECT_SPEC_TEMPLATE.md](assets/PROJECT_SPEC_TEMPLATE.md)

**Execution**: Create PROJECT_SPEC.MD in project root. Replace all template placeholders per template-mapping.md. Use "Not detected" or "None configured" for missing tools. Include version numbers where available.

**Next Step**: Proceed to Task 5.

---

### Task 5: OUTPUT

**Execution**: Inform user of file location, summary of key findings (framework, testing tools, styling approach), and any notable configurations or patterns discovered.

**Next Step**: Output completion summary.

---

## Examples

**Example 1: React + Vite + TypeScript**
- User: "Analyze this React project and generate PROJECT_SPEC"
- Result: PROJECT_SPEC.MD with React, Vite, TypeScript, Tailwind documented

**Example 2: Next.js project**
- User: "Document the tech stack of my Next.js app"
- Result: PROJECT_SPEC.MD with Next.js, App Router, SSR config documented

**Example 3: Vue + Vitest**
- User: "What technologies does this Vue project use?"
- Result: PROJECT_SPEC.MD with Vue 3, Vite, Vitest, Testing Library documented

---

## Troubleshooting

**Error: PROJECT_SPEC.MD already exists**
- Cause: User requested analysis but file was previously generated
- Solution: STOP. Inform user that PROJECT_SPEC.MD exists at project root. Do not overwrite without explicit user request.

**Error: Cannot find project root**
- Cause: Ambiguous path, no package.json in current directory
- Solution: Ask user for explicit project path. Verify path contains package.json before proceeding.

**Error: Missing or unreadable package.json**
- Cause: Invalid path or not a Node.js project
- Solution: Confirm path. If not a frontend project, inform user. Do not guess or fabricate data.

**Error: Config file not found**
- Cause: Optional config (eslint, prettier, etc.) does not exist
- Solution: Mark section as "Not configured" or "Default configuration" in output. Do not guess.

---

## Output Format

After successful completion, provide:

1. **File location** — PROJECT_SPEC.MD (absolute path in project root)
2. **Summary** — Framework, build tool, testing tools, styling approach
3. **Notable findings** — Unusual patterns, monorepo setup, key configurations
4. **Reminder** — PROJECT_SPEC.MD contains complete setup documentation

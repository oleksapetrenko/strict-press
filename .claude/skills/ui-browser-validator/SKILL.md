---
name: ui-browser-validator
description: Browser-based E2E validation using agent-browser. Runs dev server, console checklist (errors, warnings), and screen analyzer (requirements, Figma design, or screenshot comparison). Use when user says "validate UI", "check UI implementation", "compare to Figma", "run browser validation", or "validate frontend implementation". Outputs structured issue list. Read-only. Excludes data-related differences. Do NOT use for backend validation, API testing, unit tests, or modifying source code.
compatibility: Requires agent-browser CLI, Node.js dev server. Figma MCP optional for design comparison.
metadata:
  version: 2.1
  category: testing
  tags: [e2e, validation, browser, ui-testing]
---

# UI Browser Validator

## Overview

Use this skill when you need to validate UI implementation—run the dev server, visit routes, console checklist (errors, warnings, elements), and screen analyzer (requirements sections, Figma design, or screenshot comparison). Does not flag data-related differences (cell values, mock data).

**Scope**: This skill ONLY performs read-only validation. It runs the dev server, opens routes in agent-browser, and outputs a structured issue list. It does NOT modify source code, create files, or interact with forms beyond observation.

## Critical

**CRITICAL RULE**: When this skill is invoked, read [rules.md](references/rules.md) before starting. All rules are binding. This skill performs read-only validation only—never modify source code or create files except validation output when issues exist.

## Use Cases

1. **Requirements-only validation** — Trigger: "validate UI", "check implementation" — Steps: Setup → Console → Screen (sections) → Report
2. **Figma design comparison** — Trigger: "compare to Figma", Figma URL — Steps: Setup → Console → Figma mode → Report
3. **Screenshot comparison** — Trigger: User provides reference screenshot — Steps: Setup → Console → Compare mode → Report

## Workflow

**Flow**: SETUP → (OK?) → CONSOLE (per route) → (errors?) STOP : → SCREEN ANALYZER → REPORT

1. **SETUP**: Resolve configuration, extract requirements, extract Figma links, run dev server and wait for readiness
2. **CONSOLE**: Console checklist per route (no screenshots)
3. **SCREEN ANALYZER**: Analyze screen against requirements (when no console errors)
4. **REPORT**: Stop dev server, output result, cleanup

### SETUP

**Purpose**: Resolve configuration, extract requirements, extract Figma links, run dev server in background and wait for readiness.

**How to execute**: Follow [setup.md](references/setup.md) steps 1–8 in order.

**Next Step**: Proceed to Task 2 only if agent-browser is installed and dev server responds with 200. Otherwise STOP.

### CONSOLE (per route)

**Purpose**: Console checklist per route. No screenshots.

**How to execute**: Follow [console-checklist.md](references/console-checklist.md) steps 1–6 in order.

**Next Step**: If console errors found → STOP. Else proceed to Task 3 when analysis is needed; otherwise Task 4.

### SCREEN ANALYZER (when no console errors)

**Purpose**: Analyze screen against requirements. Always consider requirements.

**How to execute**: Follow [screen-analyzer.md](references/screen-analyzer.md) steps 1–3 in order.

**Next Step**: Proceed to Task 4 after analysis.

### REPORT

**Purpose**: Stop dev server, output result, and cleanup.

**How to execute**: Follow [report.md](references/report.md) steps 1–2 in order.

**Final**: Output structured issue list per schema. Stdout always; file only when issues exist.

## Examples

- **Example 1**: User says "validate UI" → Setup → Console per route → Screen analyzer (requirements only) → Report
- **Example 2**: User says "compare to Figma" with Figma URL → Setup → Console → Figma mode (get_screenshot, compare) → Report
- **Example 3**: Console errors found → STOP at Task 2, output issues, cleanup

## Troubleshooting

| Error | Cause | Solution |
|-------|-------|----------|
| agent-browser not found | agent-browser CLI not installed | Install globally: `npm install -g agent-browser`, or locally: `npm install agent-browser`. STOP. |
| Dev server fails to start | Port in use, script error, build failure | Check package.json scripts; verify port in vite.config.ts; ensure node_modules exists. STOP. |
| Figma MCP unavailable | Figma MCP not connected or not configured | Fall back to requirements-only mode; note in report that Figma comparison was skipped. |
| Connection refused / MCP not connected | MCP server not running or not authenticated | Verify MCP server in Settings > Extensions; reconnect if needed. |

## References

- [rules.md](references/rules.md)
- [setup.md](references/setup.md)
- [console-checklist.md](references/console-checklist.md)
- [screen-analyzer.md](references/screen-analyzer.md)
- [report.md](references/report.md)
- [agent-browser-commands.md](references/agent-browser-commands.md)
- [issue-schema.md](assets/issue-schema.md)
- [figma-comparison-checklist.md](references/figma-comparison-checklist.md)

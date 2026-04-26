# Task 3 — Quality Review: Execution Steps

Strict step-by-step procedure for Task 3. Execute in order. Do not skip steps.

---

## Step 1: Collect Changed Files

- Identify all files created or modified during implementation (Task 2)
- Create a list of file paths relative to project root
- Include token files (CSS, TypeScript, JSON, SCSS, Tailwind config)

## Step 2: Spawn Sub-Agent

```
Use Task tool with subagent_type="general-purpose"
```
- Do not pass any context, sub-agent should start with clean context.

**Sub-agent prompt template**:
```
Use common-quality-enhancer skill and follow its workflow exactly.

Refactor files according to rules table.

Refactor files:
[PROVIDE LIST OF CHANGED FILES - one per line with full paths]

Rules table: .claude/skills/ui-react-design-token-developer/references/rules.md
```

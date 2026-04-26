# Task 2 — Create Test Cases: Execution Steps

Strict step-by-step procedure for Task 2. Execute in order. Do not skip steps.


---

## Step 0: Prepare Sub-Agent Inputs

Gather the following from Task 1:
- **Story file path**: The validated path to the user story file
- **Story ID**: The story identifier (e.g., `story-id`)

Determine the expected output path:
- Test suite output: `.playwright-output/test-suites/story-id-feature-name.md`

## Step 1: Spawn Sub-Agent

Use Task tool with `subagent_type="generalPurpose"` and `description="Generate test cases from story"`.

**Sub-agent prompt**:

```
CRITICAL: You MUST read and follow this skill file:
.claude/skills/qa-test-case-creator/SKILL.md

Input story file: [STORY_PATH]

The SKILL.md contains a 7-task workflow. Execute all 7 tasks in order.
The skill references other files you must read — follow those instructions.

Do NOT generate test cases without reading the skill file first.

Return the output file path when complete.
```

Replace `[STORY_PATH]` with actual story file path from Task 1.

## Step 2: Collect Results

**Wait for sub-agent to complete.**

Collect from sub-agent output:
- **Test suite output path** — the path to the generated test suite markdown file

If the sub-agent fails or reports an error: **STOP** and report the error to the user. Do not proceed to Task 3.

**Validation gate**: Test suite file path collected from sub-agent. Proceed to Task 3.

---
name: ui-workflow-executor
description: Orchestrate frontend implementation through structured workflow using specialized sub-agents. Use when user requests any UI implementation, modification, or development task. Delegates planning, implementation, and validation to sub-agents.
---

# UI Workflow Executor

## Overview

Orchestrates frontend UI work through six phases. Delegates all work to sub-agents; never implements, reads files, or validates directly.

## Workflow

**CRITICAL RULE** When this skill is invoked, you MUST immediately create the following tasks (TODO) structure:

1. **PROMPT VALIDATION**: Validates user prompt
2. **PROJECT ANALYSIS**: Perform project tech stack analysis
3. **PLAN**: Analyze requirements and create implementation strategy
4. **IMPLEMENT**: Execute the plan (with parallel sub-agents when applicable)
5. **CODE QUALITY VALIDATION**: Spawn node-code-quality-validator
6. **TEST IMPLEMENTATION**: Run browser-based E2E validation using ui-browser-validator

**Rules**:
- Orchestrator only: delegate to sub-agents; never implement, read files, or validate directly.
- Clean context: sub-agents spawn with no context passed.
- **ALWAYS** use AskUserQuestion when asking the user for clarification, missing information, or decisions — never ask in plain text only.

## Task 1: PROMPT VALIDATION

**Purpose** Validate user input.

**How to execute**
- Verify if there is clear task directives. Ask if missed!
- **IMPORTANT** Project Folder for implementation SHOULD BE SPECIFICLY PROVIDED. Ask if missed. Ask ONLY project folder.

**Next Step** Proceed to Task 2.

## Task 2: PROJECT ANALYSIS

**Purpose**: Analyze project tech stack, structure, and conventions.

**How to execute**:
- If `PROJECT_SPEC.MD` exists in project root with data: skip, proceed to Task 3.
- Else:
```
Use Task tool with subagent_type="general-purpose"
```

**Sub-agent prompt template**:
```
Using ui-project-analyzer skill. Analyze project in [project_folder].

**MANDATORY**: When using the ui-project-analyzer skill, you MUST follow all rules and workflows defined in that skill. Following skill rules and workflows is MANDATORY and non-negotiable.
```

**Next step**: Proceed to Task 3.

## Task 3: PLAN

**Purpose**: Analyze requirements and create an implementation plan with parallelization strategy.

**How to execute**:
```
Use Task tool with subagent_type="general-purpose"
```

**Sub-agent prompt template**:
```
Using ui-planner skill. Create implementation plan document for [user_prompt].

**MANDATORY**: When using the ui-planner skill, you MUST follow all rules and workflows defined in that skill. Following skill rules and workflows is MANDATORY and non-negotiable.

**CRITICAL RULE**: Use the provided project analysis (PROJECT_SPEC.MD) for all project-related information. Do NOT analyze or discover the project structure, tech stack, or conventions yourself. Only use the provided project spec.

Project analysis: [project_analysis_file_path] (read and include full content)
```

**Expected outputs**:
- Implementation plan with clear steps
- `[plan_file_path]`
- Identification of independent vs. dependent tasks
- Parallelization strategy (which tasks can run in parallel)
- File/component structure
- Detailed token usage report

**Next step**: Proceed to IMPLEMENT phase using the plan.

## Task 4: IMPLEMENT

**Purpose**: Execute the implementation plan, spawning parallel sub-agents when applicable.

**How to execute**:

**For parallel tasks** (independent tasks identified in PLAN):
- Spawn multiple sub-agents in a single message using multiple Task tool calls
- Each sub-agent receives its specific task scope
- All parallel agents must complete before proceeding to VALIDATE
- Guidelines: [references/parallelization-guidelines.md](references/parallelization-guidelines.md)

**For sequential tasks** (dependent tasks):
- Spawn sub-agents one at a time
- Wait for each to complete before starting the next dependent task

**Update Implement task**:
- Update `Task 4: IMPLEMENT` adding parallel and sequential tasks planned.

**Sub-agent prompt template**:
```
    - **CRITICAL RULE**: Use the provided project analysis (PROJECT_SPEC.MD) for all project-related information. Do NOT analyze or discover the project structure, tech stack, or conventions yourself. Only use the provided project spec.
    - **MANDATORY**: When using any skill (ui-react-component-developer, ui-react-feature-developer, etc.), you MUST follow all rules and workflows defined in that skill. Following skill rules and workflows is MANDATORY and non-negotiable.
    - **SKIP TEST IMPLEMENTATION**: Do NOT run browser-based E2E validation.
    - **NO TODO STRUCTURE**: Do NOT create tasks (TODO) structure. Execute the implementation directly per the plan.
    - Provide project analysis from Task 2: `[project_analysis_file_path]` (read and include full content)
    - Provide tasks details from plan implementation file
    - NEVER provide file path to sub-agent
```

**Expected outcomes from sub-agents**:
- Implemented code following the plan
- All identified tasks completed
- Detailed token usage report

**Next step**: After all implementation sub-agents complete, proceed to Task 5.

## Task 5: CODE QUALITY VALIDATION

**Purpose**: Run type-check, lint, format, and test on the project.

**How to execute**:

1. **Collect changed files list**:
   - Extract file paths from the implementation plan (PLAN_IMPLEMENTATION.md) for all files created or modified during implementation
   - Create a list of file paths relative to project root
   - Include feature files, component files, hook files, API files, type files, and style files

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

   **CRITICAL RULE**: Use the provided project analysis (PROJECT_SPEC.MD) for all project-related information. Do NOT analyze or discover the project structure, tech stack, or conventions yourself. Only use the provided project spec.

   Project analysis: [project_analysis_file_path] (read and include full content)
   ```

3. **Process validation results**:
   - Receive validation summary from sub-agent
   - If issues found, fix them immediately (or return to IMPLEMENT phase with specific fixes)
   - Re-run validation sub-agent until zero errors

**Next Step**: Proceed to Task 6 after code quality validation passes.

## Task 6: TEST IMPLEMENTATION

**Purpose**: Run browser-based E2E validation to verify the implemented feature renders correctly, has no console errors, and meets design when Figma links are provided.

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

   **Plan implementation file**: [ABSOLUTE_PATH_TO_PLAN_IMPLEMENTATION.md - e.g. .sdlc-cgen/ui/plans/[datestamp]/PLAN_IMPLEMENTATION.md] (read and include full content)

   **Requirements**: [REQUIREMENTS FROM USER REQUEST AND PLAN - required sections, elements, layout, user flows]

   **Figma links**: [PASTE ALL FIGMA URLs FOR DESIGN COMPARISON - or "None" if no Figma design was provided]

   **Routes to validate**: [LIST OF ROUTES IMPLEMENTED - e.g. /, /dashboard, /settings - one per line, from implementation plan]

   **Required elements** (from implementation plan): [LIST KEY ELEMENTS TO VERIFY - e.g. main heading, form submit button, data table - or "per design" when Figma provided]
   ```

3. **Process browser test results**:
   - **Success** (zero blocking issues): Proceed to completion.
   - **Error** (blocking issues found):
     1. Fix each blocking issue in the implementation (or return to IMPLEMENT phase with specific fixes).
     2. Re-run Task 6 (spawn sub-agent again).
     3. If zero blocking issues → proceed to completion.
     4. If blocking issues persist after fixes: report the remaining issues to the user; do NOT mark as complete. Output: `Browser test failed. [X] blocking issues remain. [List issues].`
   - Non-blocking issues (e.g. warnings): log and optionally fix; do not block completion.

**If validation fails** (Task 5 or Task 6):
- Return to IMPLEMENT phase with specific fixes needed
- Re-run validation from Task 5

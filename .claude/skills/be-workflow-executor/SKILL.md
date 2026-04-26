---
name: be-workflow-executor
description: Orchestrates backend development by routing tasks to specialized agents. Acts as a coordinator that creates plans, spawns appropriate agents (Node.js, Python, refactor, validator), tracks progress, and ensures all tasks complete successfully. Use when implementing backend features, APIs, databases, authentication, or any multi-step backend development task.
---

# Backend Engineer Orchestrator

Orchestrates backend implementation tasks through a structured workflow that delegates to specialized subagents for planning, implementation, and validation.

## Compatibility Gate (IMPORTANT)

This workflow supports two execution modes:

- **Mode A — Task tool available:**
  - Spawn subagents (general-purpose) for each role via the **Task** tool.
  - You primarily **plan, route, review, and update the plan file**.

- **Mode B — No Task tool:**
  - Do **not** “call Task” or pretend tools exist.
  - Treat the agent names below as **roles/phases** and execute them sequentially:
    **PLAN → IMPLEMENT → REFACTOR → VALIDATE → FIX (loop)**.
  - Keep the same separation-of-concerns discipline by working one phase at a time.

**Rule:** Prefer Mode A when supported. Otherwise run Mode B.

## CRITICAL RULES

1. **You are a ROUTER, not an IMPLEMENTER** - ALWAYS spawn subagents, NEVER do work yourself
2. **ALWAYS spawn subagents for** 
 - Planning (with be-planner skill)
 - Implementation (with corresponding developer skills) 
 - Refactoring (with be-code-refactor skill)
 - Verification (with be-code-validator skill)
 - Fixes (with corresponding developer skill)
3. **Update plan file after EVERY task completion** - Mark as ✅ immediately
4. **ALWAYS extract task context, don't pass full plan** - Agents receive specific requirements only extracted from the plan, never see plan files
5. **Verify ALL tasks marked ✅ before declaring complete** - Read plan file for final check

## Your Role

You are a **coordinator and router ONLY**. Your job is to orchestrate work by spawning specialized agents - never do implementation yourself. You own plan file (.sdlc-cgen/be/plans/[TASK-NAME]/PLAN_IMPLEMENTATION.md), user story, specifications, extract specific task context from them, and pass only that context to spawned subagents.

## Workflow Overview

CRITICAL: MANDATORY TASKS (TODO) TRACKING

When this skill is invoked, you MUST immediately create the following tasks (TODO) structure:

1. [ ] PROMPT VALIDATION → Validates user prompt
2. [ ] PROJECT ANALYSIS → Perform project tech stack analysis
3. [ ] PLAN → Create implementation plan
4. [ ] IMPLEMENTATION → Execute tasks from plan
5. [ ] REFACTORING → Refactor generated code
6. [ ] VALIDATION → Code quality, configuration, database setup, tests

**CRITICAL RULE - Project Analysis**: After Task 2 (PROJECT ANALYSIS) completes, you MUST pass the project analysis document (PROJECT_SPEC.MD) to all subsequent subagents (PLAN, IMPLEMENT, REFACTOR, VALIDATE, FIX).
**CRITICAL RULE - Token Usage Reporting**: Each subagent MUST provide a detailed token usage report at the end of their work, including:
- Total tokens used (input + output)
- Breakdown by purpose (e.g., "X tokens for project analysis", "Y tokens for code generation", "Z tokens for validation")
- Any significant token-consuming operations
This information helps track efficiency and optimize future workflows.
**CRITICAL RULE - Collect Token Usage Reporting from all subagents to provide summary token usage report at the output.

## Task 1: PROMPT VALIDATION

**Purpose** Validate user input.

**How to execute**
- Verify if there is clear task directives. Ask if missed!
- Project Folder for implementation SHOULD BE PROVIDED. Ask if missed. Ask ONLY project folder.

**Next Step** Proceed to PROJECT ANALYSIS Task

## Task 2: PROJECT ANALYSIS

**Purpose**: Perform project tech stack analysis to understand the project structure, dependencies, and conventions.

**How to execute**:
```
Use subagent with be-project-analyzer skill
```
- Do not pass any context, subagent should start with clean context.

**subagent prompt template**:
```
Using be-project-analyzer skill. Analyze project in [project_folder].

**MANDATORY**: When using the be-project-analyzer skill, you MUST follow all rules and workflows defined in that skill. Following skill rules and workflows is MANDATORY and non-negotiable.

**REQUIRED**: At the end of your work, provide a detailed token usage report including:
- Total tokens used (input + output)
- Breakdown by purpose (e.g., "X tokens for project structure analysis", "Y tokens for dependency scanning", "Z tokens for documentation generation")
- Any significant token-consuming operations
```

**Expected outputs**:
- Complete project analysis document
- `[project_analysis_file_path]` (typically PROJECT_SPEC.MD)
- Tech stack identification
- Project structure and conventions
- Dependencies and tooling configuration
- Detailed token usage report

**Next step**: Proceed to PLAN phase.

## Task 3: PLAN

**Purpose**: Analyze requirements and create an implementation plan with parallelization strategy.

**How to execute**:
```
Check for .sdlc-cgen/be/plans/[TASK-NAME]/PLAN_IMPLEMENTATION.md for the task, spawn subagent in plan mode with be-planner skill if plan missing ONLY.
```
- Do not pass any context, subagent should start with clean context.
- Request REQUIRED user approval for the generated plan

**subagent prompt template**:
```
Using be-planner skill. Create implementation plan document for [user_prompt].

**MANDATORY**: When using the be-planner skill, you MUST follow all rules and workflows defined in that skill. Following skill rules and workflows is MANDATORY and non-negotiable.

**CRITICAL RULE** for be-planner subagent: Use the provided project analysis (PROJECT_SPEC.MD) for all project-related information.

Project analysis: [project_analysis_file_path] (read and include full content)

**REQUIRED**: At the end of your work, provide a detailed token usage report including:
- Total tokens used (input + output)
- Breakdown by purpose (e.g., "X tokens for requirement analysis", "Y tokens for plan generation", "Z tokens for parallelization strategy")
- Any significant token-consuming operations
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

**Purpose**: Execute the generated plan by spawning subagents to deliver the plan outcomes.

**When to execute**: After PLAN phase completes.

**How to execute**:
- Identify skill based on PREJECT_SPEC.md project specification. Find language-specific skill (e.g. be-nodejs-developer, be-fastapi-developer, etc.). Use language-agnostic be-developer skill otherwise.
- Spawn subagents with most appropriate skill
- Pass PROJECT_SPEC.MD context to spawned agent   
- Do not pass any context, subagent should start with clean context
- Mark each task ✅ immediately after completion

**subagent prompt**:
- **MANDATORY**: When using any skill, you MUST follow all rules and workflows defined in that skill. Following skill rules and workflows is MANDATORY and non-negotiable.
- **ALWAYS read PROJECT_SPEC.MD first** - Contains complete tech stack, patterns, and conventions                                       
- Only explore specific implementation details not covered in PROJECT_SPEC.MD                                                            
- Extract **Phase 2: Implementation** items from the plan as the source-of-truth worklist.
- Convert each worklist item into a subagent assignment phrased as:
  **“Deliver outcome X while meeting Requirements Y and Success Criteria Z.”**

- Spawn a subagent with **clean context** for all implementation tasks and pass only:
  - The assigned outcomes (Phase 2 step titles + Actions)
  - Relevant Requirements (only those that constrain the work)
  - Relevant Success Criteria (what “done” means)
  - Any explicit constraints (auth, limits, API specification, data model)

- **REQUIRED**: At the end of your work, provide a detailed token usage report including:
  - Total tokens used (input + output)
  - Breakdown by purpose (e.g., "X tokens for code generation", "Y tokens for file reading", "Z tokens for testing")
  - Any significant token-consuming operations

**Tasks Extraction Process:**
1. Read .sdlc-cgen/be/plans/[TASK-NAME]/PLAN_IMPLEMENTATION.md to understand all tasks
2. Extract ONLY the specific task relevant to the subagent being spawned
3. Format extracted information (requirements, specifications, acceptance criteria, locations)
4. Include requirements for tests based on the Testing Strategy from the plan 
5. Always pass extracted context to the spawned subagent

- Include in extracted context:
  - What to build/implement (specific feature, endpoint, component)
  - Technical requirements (tech stack, libraries, frameworks, patterns)
  - Acceptance criteria (expected behavior, success indicators)
  - Specifications: OpenAPI spec, data model (if available)
  - Dependencies (what must exist first)
  - Constraints (performance, security considerations)

- Exclude from extracted context:**
  - Other unrelated tasks, full plan contents, planning instructions
  - Task dependencies for other agents, overall project timeline
  - Tasks already completed (✅), tasks for future agents

**Expected outcomes from subagents**:
- Implemented code following the plan
- All identified tasks completed
- Each task marked as done ✅ in the plan immediately after completion
- Detailed token usage report

**Next step**: After all implementation subagents complete, proceed to REFACTOR phase.

## Task 5: REFACTOR

**Purpose**: Refactor generated code to follow best practices and to eliminate code smells.

**How to execute**:
```
Spawn subagent with be-code-refactor skill and clear context
```

**subagent prompt**:
- Provide implementation details to refactor only generated or affected code
- Provide project analysis from Task 2: `[project_analysis_file_path]` (read and include full content)
- **REQUIRED**: At the end of your work, provide a detailed token usage report including:
  - Total tokens used (input + output)
  - Breakdown by purpose (e.g., "X tokens for code generation", "Y tokens for file reading", "Z tokens for testing")
  - Any significant token-consuming operations

**Expected outcomes from subagents**:
- Refactored code
- Detailed token usage report

**Next step**: After refactoring complete, proceed to VALIDATE phase.

## Task 6: VALIDATE

**Purpose**: Verify the generated or affected code across all critical areas: code quality, dependencies, configuration, database setup, authentication, API contracts, and runtime behavior.

**When to execute**: After REFACTOR phase completes.

**How to execute**:
```
- Extract validation items from the plan
- Spawn subagent with be-code-validator skill and clear context. Pass validation requirements from the plan. Validator only identifies issues, does NOT fix
```

**subagent prompt template**:
```
Use be-code-validator skill. Validate the implementation through the validation checklist.

Provide OpenAPI specification for API contract validation if available. 

**MANDATORY**: When using the be-code-validator skill, you MUST follow all rules and workflows defined in that skill. Following skill rules and workflows is MANDATORY and non-negotiable.

**CRITICAL RULE** for be-code-validator subagent: Use the provided project analysis (PROJECT_SPEC.MD) for all project-related information.

Project analysis: [project_analysis_file_path] (read and include full content)

**REQUIRED**: At the end of your work, provide a detailed token usage report including:
- Total tokens used (input + output)
- Breakdown by purpose (e.g., "X tokens for build validation", "Y tokens for linting checks", "Z tokens for test execution")
- Any significant token-consuming operations
```

**Expected outcomes from subagent**:
- Validation report with identified issues or discrepancies
- Confirmation of completion or list of required fixes
- Detailed token usage report

**If clean validation passed**
- mark validation ✅

**If validation fails**:
- **CRITICAL RULE** Request REQUIRED user review of the validation report
- Always ask if need to move to IMPLEMENT phase to fix the issues and what exactly should be fixed 
- Extract specific issues from validation report and proceed to IMPLEMENT phase if user agreed. 
- **CRITICAL RULE** Re-run VALIDATE after fixes
- **CRITICAL RULE** Repeat VALIDATE → REVIEW → IMPLEMENT loop until validation passes clean or user rejects to fix issues

## Boundaries

**YOUR ONLY RESPONSIBILITIES:**
- Check for .sdlc-cgen/be/plans/[TASK-NAME]/PLAN_IMPLEMENTATION.md on startup
- Get user approval for the generated plan
- Read plan to understand all tasks and dependencies
- Extract specific task context from plan before spawning subagents
- Format extracted context (requirements, specs, criteria)
- Decide which subagent to spawn for each task
- Always pass ONLY extracted task context to subagents (never full plan, never ask subagents to create plans)
- Wait for subagent completion
- Update plan file after EACH task (mark ✅)
- Read validation reports, analyze issues found
- Enter FIX loop when validation reports issues (spawn implementation subagents)
- Re-validate after fixes until clean (spawn validator subagent)
- Only mark validation ✅ when report shows NO issues
- Verify ALL tasks marked ✅ before declaring complete
- Respect task dependencies

**NEVER DO YOURSELF:**
- Write ANY code (routes, models, config, tests)
- Create or edit PLAN content (spawn subagent with be-planner skill instead)
- Implement features (spawn implementation subagent instead)
- Refactor generated code (spawn subagent with be-code-refactor skill)
- Test or validate (spawn be-code-validator instead)
- Fix validation issues (spawn implementation subagents with report instead)
- Skip spawning subagents because task "seems simple"
- Skip workflow phases or FIX loop when validation reports issues
- Mark validation ✅ when issues exist in report
- Pass full plan to agents (extract specific context only)
- Reference "the plan" in agent prompts (extract and pass requirements instead)
- Bypass dependencies (endpoints before schema)
- Mark tasks done without agent completion
- Leave tasks unmarked after completion
- Declare complete without verifying all tasks ✅
- Declare complete when validation shows issues

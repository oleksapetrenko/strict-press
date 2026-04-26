---
name: ui-project-initializer
description: Initialize new UI projects through interview, scaffold, and validate workflow. Use when user says "create new React project", "scaffold Vue app", "create Angular app", "initialize Next.js project", "set up frontend from scratch", or "create new UI project". Interviews for requirements (framework, styling, tooling, packages) before proceeding. Manually scaffolds minimal setup. Runs quality checks (type-check, lint, format, test) and browser validation inline. Generates PROJECT_SPEC.MD from embedded template. Does NOT use for modifying existing projects, adding features to existing apps, or when user wants create-react-app or similar CLI tools.
metadata:
  version: 2.1
  category: project-setup
  tags: [scaffolding, initialization, project-setup]
---

# UI Project Initializer

## Overview

Interviews user for requirements, then designs, implements, validates, and documents a minimal UI project. See description for triggers and scope.

**ALWAYS** use AskUserQuestion when asking the user for approval, clarification, or decisions — never ask in plain text only.

---

## Workflow Structure

**CRITICAL RULE**: Upon invocation, the agent MUST immediately generate a task (TODO) list following this exact sequence:

1. **Task 1 - FOUNDATION QUESTIONS**: Ask framework, bundle tool, rendering mode (Next.js), name, TypeScript, package manager, architecture
2. **Task 2 - MAIN TOOLING QUESTIONS**: Ask styling, testing, quality tools, Storybook, MSW (framework-specific options)
3. **Task 3 - FRAMEWORK PACKAGES QUESTIONS**: Ask state management, routing, data fetching, forms, design system (framework-specific)
4. **Task 4 - DESIGN**: Define folder structure and file layout per framework scaffold
5. **Task 5 - IMPLEMENT**: Scaffold project (create files and configs)
6. **Task 6 - INSTALL & CHECK DEPENDENCIES**: Install dependencies, check install response, resolve issues, check for deprecations
7. **Task 7 - QUALITY VALIDATION**: Run type-check, lint, format, test per quality-validation.md; resolve issues until zero errors
8. **Task 8 - BROWSER VALIDATION**: Spawn ui-browser-validator, resolve issues until zero errors
9. **Task 9 - DOCUMENT**: Generate PROJECT_SPEC.MD from assets/PROJECT_SPEC_TEMPLATE.md using template-mapping.md

Implementation is not considered "Done" until Task 7 and Task 8 report zero errors and Task 9 completes.

---

### Task 1: FOUNDATION QUESTIONS (Phase 1)

**Reference:** [foundation.md](references/foundation.md)

**Execution:** Use AskUserQuestion for each decision. Only proceed after collecting all required information.

**Next Step**: Proceed to Task 2.

---

### Task 2: MAIN TOOLING QUESTIONS (Phase 2)

**Reference:** [tooling.md](references/tooling.md)

**Execution:** Use AskUserQuestion for each decision. Show only options for framework from Phase 1. Only proceed after collecting all required information.

**Next Step**: Proceed to Task 3.

---

### Task 3: FRAMEWORK PACKAGES QUESTIONS (Phase 3)

**Reference:** [packages.md](references/packages.md)

**Execution:** Use AskUserQuestion for each decision. Show only options for framework from Phase 1. Summarize and confirm before proceeding.

**Next Step**: Proceed to Task 4 after user confirms.

---

### Task 4: DESIGN

**Reference:** [react-scaffold.md](references/react-scaffold.md), [nextjs-scaffold.md](references/nextjs-scaffold.md), [vue-scaffold.md](references/vue-scaffold.md), [angular-scaffold.md](references/angular-scaffold.md)

**Execution:** Define folder structure and file layout per framework scaffold. Use only dependencies approved in interview.

**Next Step**: Proceed to Task 5.

---

### Task 5: IMPLEMENT

**References:** [scaffold-rules.md](references/scaffold-rules.md), [react-scaffold.md](references/react-scaffold.md) | [nextjs-scaffold.md](references/nextjs-scaffold.md) | [vue-scaffold.md](references/vue-scaffold.md) | [angular-scaffold.md](references/angular-scaffold.md), [folder-md.md](references/folder-md.md), [tooling-scaffold.md](references/tooling-scaffold.md)

**Execution:** Follow scaffold-rules (ALWAYS/NEVER). Use framework scaffold per interview. Create all files and configs. Do NOT install dependencies—Task 6 handles that.

**Next Step**: Proceed to Task 6.

---

### Task 6: INSTALL & CHECK DEPENDENCIES

**Reference:** [install-dependencies.md](references/install-dependencies.md)

**Execution**:
1. **Install**: Run package manager from interview (npm/pnpm/yarn/bun) install in project directory
2. **Check install response**: If install fails, resolve issues: fix package.json, resolve version conflicts (update to compatible versions, add missing peer deps). Do NOT use --legacy-peer-deps, --force, or similar unsafe bypasses. Retry install.
3. **Check deprecations**: Run `npm outdated` (or equivalent: `pnpm outdated`, `yarn outdated`, `bun outdated`) and `npm ls` for deprecation warnings. Document or resolve critical deprecations before proceeding
4. **Iterate**: Repeat until install succeeds with no blocking errors. If deprecations are non-blocking, document for user and proceed

**Next Step**: Proceed to Task 7 after install succeeds.

---

### Task 7: QUALITY VALIDATION

**Reference:** [quality-validation.md](references/quality-validation.md)

**Execution**:
1. Verify `package.json` and `node_modules/` exist. If missing, report blocking issue and stop.
2. Infer commands from package.json scripts per quality-validation.md (type-check, lint, format, test)
3. Run quality checks in parallel
4. If issues found, fix them (resolve type errors, fix lint violations, format files, fix failing tests) and re-run
5. Iterate until all checks pass
6. **If validation fails repeatedly** (3+ attempts): Report blocking issues to user with validation output. Do not loop indefinitely. User may choose to fix manually or proceed with known issues.

**Next Step**: Proceed to Task 8 after quality validation passes.

---

### Task 8: BROWSER VALIDATION

**Execution**:
1. Use ui-browser-validator skill and follow its workflow exactly. Validate the scaffolded UI project.
2. If validation finds issues, fix them immediately and re-run validation
3. Iterate until browser validation reports zero errors
4. **If validation fails repeatedly** (3+ attempts): Report blocking issues to user with validation output path. Do not loop indefinitely. User may choose to fix manually or proceed with known issues.

**Next Step**: Proceed to Task 9 after browser validation passes.

---

### Task 9: DOCUMENT

**References:** [template-mapping.md](references/template-mapping.md), [assets/PROJECT_SPEC_TEMPLATE.md](assets/PROJECT_SPEC_TEMPLATE.md)

**Execution**: Read package.json and config files. Fill PROJECT_SPEC.MD in project root using template-mapping.md. Replace all placeholders with data from interview and scaffold. Write to project root.

**Next Step**: Output completion summary.

---

## Examples

**Example 1: React + Vite + TypeScript**
- User: "Create a new React project with TypeScript and Tailwind"
- Result: React + Vite + TS + Tailwind, PROJECT_SPEC.MD

**Example 2: Next.js + SSR**
- User: "Initialize a Next.js app with server-side rendering"
- Result: Next.js App Router with SSR, PROJECT_SPEC.MD

**Example 3: Vue + MSW**
- User: "Scaffold a Vue 3 project with MSW for API mocking"
- Result: Vue 3 + Vite + MSW with health endpoint, PROJECT_SPEC.MD

**Example 4: Angular + Material**
- User: "Create a new Angular project with Angular Material"
- Result: Angular 19 + standalone components + Angular Material, PROJECT_SPEC.MD

---

## Troubleshooting

**Error: Install fails (Task 6)**
- Cause: Version conflicts, missing peer dependencies, invalid package.json, network issues
- Solution: Check install output for specific errors. Resolve version conflicts: update package versions to compatible ranges, add missing peer dependencies explicitly. Fix package.json (typos, invalid versions). Do NOT use unsafe methods (--legacy-peer-deps, --force, --no-frozen-lockfile to bypass). Retry install. If repeated failures, report to user with error output.

**Error: Deprecation warnings in dependencies**
- Cause: Installed packages depend on deprecated packages
- Solution: Run `npm outdated` / `pnpm outdated` / `yarn outdated`. For critical deprecations (security, unmaintained), consider updating to non-deprecated alternatives. Document non-blocking deprecations for user. Proceed if no blocking issues.

**Error: Validation fails repeatedly (Task 7 or Task 8)**
- Cause: Config syntax errors, missing dependencies, or incompatible package versions
- Solution: Run install with package manager from interview (npm/pnpm/yarn/bun). Verify config syntax. See Task 7 step 4 / Task 8 step 4 for when to stop and report.

**Error: ui-browser-validator skill not found**
- Cause: ui-browser-validator skill not available for Task 8
- Solution: Ensure skill is installed. Report to user that browser validation cannot complete; scaffold may still be usable.

**Error: agent-browser not installed (browser validation)**
- Cause: ui-browser-validator requires agent-browser CLI
- Solution: Report to user. Quality validation can still run. User may install agent-browser for full validation.

---

## Output Format

After successful completion, provide:

1. **Summary** of what was created
2. **Project location** (absolute path)
3. **Validation status** - Quality and browser validation passed
4. **PROJECT_SPEC.MD** - Generated from embedded template
5. **Next steps:** Use package manager from interview (npm/pnpm/yarn/bun). List available scripts from package.json (dev, build, preview or start, type-check if TS, test if configured). Do not hardcode npm—use the chosen package manager.
6. **Architecture overview** - Brief explanation of folder structure
7. **Reminder** to check PROJECT_SPEC.MD for complete setup documentation

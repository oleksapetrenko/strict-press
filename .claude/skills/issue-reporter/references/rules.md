# Common Issue Reporter — Rules

## Scope Rules

**ALWAYS** perform read-only analysis only. Never modify source code.
**ALWAYS** use AskUserQuestion for output mode selection — never assume.
**ALWAYS** use AskUserQuestion when information is missing or ambiguous.
**NEVER** fix, refactor, or modify any source files.
**NEVER** run validation skills — this skill only reports user-provided issues.
**NEVER** scan the codebase to find issues — only report issues explicitly provided by the user or another skill.
**NEVER** create Jira tickets or GitHub Issues without explicit user confirmation.

## Direct Input Rules

**ALWAYS** preserve the user's original wording in the issue description
**ALWAYS** infer severity and category from context when not explicitly stated
**ALWAYS** use AskUserQuestion if the problem statement is unclear or too vague to create a meaningful issue
**NEVER** reject an issue because it lacks optional fields — fill with sensible defaults
**NEVER** alter the user's intent — report what they described, not a reinterpretation
**PREFER** extracting location details (file, component, route) from context when available over leaving as "N/A"

## Output Rules

**ALWAYS** ask user which output mode before delivering
**ALWAYS** deduplicate issues (same file + line + message = duplicate)
**ALWAYS** sort issues by severity (Critical > High > Medium > Low) then by file path
**ALWAYS** include issue counts and summary in output
**NEVER** create Jira tickets without explicit user confirmation of project key and issue type
**NEVER** create GitHub Issues without explicit user confirmation of repository
**NEVER** leave temporary files behind after delivery

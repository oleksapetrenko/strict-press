# QA Workflow — Rules

## Orchestration

**ALWAYS** delegate to sub-skills via Task tool with `subagent_type="generalPurpose"`
**ALWAYS** wait for sub-agent completion before next task
**ALWAYS** collect output paths/results from sub-agents
**NEVER** analyze, fix, or generate test cases/specs yourself

## Input Collection

**ALWAYS** collect story source, base URL, automation intent before Task 2
**ALWAYS** check user message first, then use AskQuestion for missing inputs
**ALWAYS** validate story file exists.
**NEVER** proceed without all inputs confirmed

## Delegation

**ALWAYS** pass complete prompts with all inputs to sub-agents
**ALWAYS** include skill name (qa-test-case-creator, qa-playwright-automation) in prompt
**NEVER** pass full conversation context — only necessary info

## Story Files

**ALWAYS** copy story to `.playwright-output/stories/[STORY_ID].md` on intake
**NEVER** modify original story file (read-only)

## Output

**ALWAYS** report results: test suite path, spec path, pass/fail counts
**ALWAYS** output markdown only
**NEVER** create DOCX, PDF, PPTX, HTML formats

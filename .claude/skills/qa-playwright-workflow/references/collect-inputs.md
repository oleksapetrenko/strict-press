# Task 1 — Collect Inputs: Execution Steps

Strict step-by-step procedure for Task 1. Execute in order. Do not skip steps.

---

## Step 1: Check User Message for Provided Inputs

Scan the user's invoking message for any of the following inputs. Record which are already provided:

1. **Story source** — a file path, URL to a story document, or prompt
2. **Base URL** — app URL (e.g. `http://your-app-url/`)
3. **Automate** — explicit "yes"/"no" to automated Playwright tests (e.g. "write tests", "automate", "no tests")

---

## Step 2: Consolidated Ask (if any inputs are missing)

After Step 1, count how many of the required inputs are still missing (story source, base URL, automation intent).

- **If all inputs are already provided** → skip to validation gate at the bottom. No questions needed.
- **If any inputs are missing** → use AskUserQuestion tool to ask for ALL missing inputs at once (do not ask one at a time).

**IMPORTANT**: Story source and Base URL must be text inputs. The user types whatever value they have (path, URL, or any format) and it will be handled correctly.

```
To start the QA workflow, please provide the missing details:

[if story missing]  - Story file path or URL (type the value):
[if base URL missing]  - App base URL (type the value, e.g. http://your-app-url/containers):
[if automation missing]  - Create automated Playwright tests?
    1. Yes — write + run tests
    2. No — test cases only
```

Parse the single response and populate all provided inputs.

---

**Validation gate**:

1. **Validate story source**:
   - If file path → confirm file exists. If not found → STOP: "Story file not found at [path]."
   - If URL → fetch content. If fetch fails → STOP: "Could not fetch story from [url]."
   - If inline text → confirm content is non-empty.

2. **Copy story to `.playwright-output/stories/`**:
   - Determine `[STORY_ID]` from filename or story header (e.g. `story-id`)
   - Copy/save story content to: `.playwright-output/stories/[STORY_ID].md`
   - Pass this copied path to Task 2 — original never modified.

3. Confirm base URL and mode collected.

Proceed to Task 2.

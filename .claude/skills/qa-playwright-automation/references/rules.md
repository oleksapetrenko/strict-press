# Binding Rules — qa-playwright-automation

## ALWAYS

- **ALWAYS** save one `.spec.ts` per AC to `.playwright-output/test-suites/[story-id]/[ac-id].spec.ts`
- **ALWAYS** map every TC to exactly one `test()` — never skip a TC
- **ALWAYS** use semantic locators in priority order: `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText` → `getByAltText` → `getByTitle` → `getByTestId`
- **ALWAYS** add an assertion after every action (click, hover, fill, selectOption) — an action with no following `expect()` is not a test
- **ALWAYS** use `expect.soft()` for every condition when Expected has multiple AND/OR conditions — so all conditions are checked and all failures appear in the report; the test still fails at the end if any soft assertion failed, video and trace are captured
- **ALWAYS** use `test.describe()` and `test.beforeEach()` for common setup
- **ALWAYS** name tests: `test('[story-id]-NN - should [description]', ...)` — e.g. `us3-015 - should show week tab selected by default`
- **ALWAYS** comment each step: `// Step N: description`
- **ALWAYS** use `process.env.BASE_URL` with `/// <reference types="node" />` at top
- **ALWAYS** declare `const TIMEOUT = 5000;` at file scope (after `baseUrl`) and use it for every `waitForRequest`, `waitForResponse`, `toBeVisible`, `waitForLoadState`, and any other explicit timeout — never hardcode numeric timeout values inline
- **ALWAYS** let the test fail when AC is violated — add `// FAIL: app bug — description` above the failing assertion and leave it failing

---

## NEVER: Forbidden Patterns

Every `test()` must contain at least one assertion that produces a red result if the app behaves incorrectly. A test that cannot physically fail is not a test.

**NEVER use always-true assertions.** Patterns like `expect(condition || true).toBe(true)`, `expect(true).toBe(true)`, or `expect(count).toBeGreaterThanOrEqual(0)` always pass regardless of app behavior. Use a direct web-first assertion on the actual element or value.

**NEVER silence failures via conditional execution.** Wrapping assertions in `if (await element.isVisible())` means the test is always green when the element is missing. If the element must be there per AC — assert it unconditionally with `expect(element).toBeVisible()`. This applies especially to tooltips, modals, and popups — if AC says an element appears, assert it unconditionally.

**NEVER use `console.warn` instead of failing.** Logging a bug message and then asserting `>= 0` keeps the test green. Leave the assertion failing and add `// FAIL: app bug — description` above it.

**NEVER catch API errors and skip the test.** Using `.catch(() => null)` followed by `test.skip()` hides real failures. Let the request fail naturally. If the whole suite depends on a server being up, use a single `beforeAll` that throws — not per-test skips.

**NEVER use `waitForTimeout` as a waiting strategy.** It does not verify anything happened. Wait for an observable event instead — `waitForResponse`, `expect(locator).toBeVisible()`, or `waitForLoadState('networkidle')`.

**NEVER use only `toBeVisible()` when Expected specifies more.** Explore the live app with Playwright tools to discover the actual value, then match the assertion to what Expected describes — for example: color/style → `toHaveCSS`, text → `toContainText` / `toHaveText`, count → `toHaveCount`, state → `toBeChecked` / `toBeDisabled` / `toBeFocused`.

**NEVER check region or container visibility as proxy for filter or search results.** The container is always visible. Assert the actual rows, items, or text that should have changed.

**NEVER check only the HTTP status code in API tests** when Expected specifies data structure, sorting, or count. Parse the response body and assert the actual data.

**NEVER use CSS class selectors or XPath** as primary locators.

**NEVER use manual boolean assertions** like `expect(await locator.isVisible()).toBe(true)` — use web-first `expect(locator).toBeVisible()`.

**NEVER use `test.fixme()` for any reason.** App bugs, env blockers, and unclear requirements must all remain failing with a `// FAIL: [app bug | env bug | unclear requirement] — description` comment above the test.

**NEVER use `expect.soft()` to hide bugs.** Soft failures still fail the test at the end — use `expect.soft()` only to collect all failures in a multi-condition test, not to suppress them.

---

## Key Patterns

**Appearing elements (tooltips, modals, dialogs, popovers, dropdowns, panels, toasts, banners)** — whenever AC says something "appears", "opens", "shows", or "is displayed" after a user action, always assert: (1) the element is **visible** with `toBeVisible()` — not just present in DOM, (2) the element contains the **expected content** with `toContainText` or `toHaveText`. Both checks are mandatory. A test that only asserts visibility without content, or only content without visibility, is incomplete. For hover-triggered elements additionally: `await element.hover()` before asserting. **NEVER substitute `toHaveAttribute('title', ...)` for a visible tooltip/popover check** — `title` attribute presence does not mean a visible element appears on screen. Use `toHaveAttribute('title')` only as an additional check, never as a replacement for `toBeVisible()`.

**Visual properties** — when Expected specifies a visual property (color, size, style, icon type), assert that property directly using `toHaveCSS`, `toHaveAttribute`, or `toHaveClass`. Discover the actual values from the live app via browser snapshot. `toBeVisible()` alone does not verify any visual property.

**Multi-condition Expected** — when Expected says "X AND Y AND Z", use `expect.soft()` for each condition separately. This ensures all conditions are evaluated and all failures are reported. The test result is still FAILED if any soft assertion failed.

**State persistence** — when Expected mentions "persists after refresh" or "survives navigation", assert the state, then reload the page or navigate away and back, then assert the same state again.

**API call triggered by UI action** — when Expected ties a UI action to an API call, set up `page.waitForResponse` before the action (without awaiting it), perform the action, then await the response and assert both status and body. This order is important to avoid race conditions. **Make `waitForResponse` specific to the triggered action** — include query params or request body patterns that uniquely identify the response (e.g. `r.url().includes('search=ZZZNOMATCH')` not just `r.url().includes('/containers')`). A broad `waitForResponse` that matches the initial page load is not a test of the triggered action.

**Mock only what the test controls** — when a test mocks a specific response to test a particular scenario (e.g. POST /containers → 409), also mock any other endpoint that the same test flow requires to reach the assertion (e.g. if filling the form needs GET /seed-types to load options, mock that too). If a real backend is available and is not part of the scenario under test, let it run normally. Only mock what you are controlling — but do not let an unrelated endpoint's failure block the test from reaching the assertion it is designed to check.

**TC coverage completeness** — every TC in the test plan `.md` must have a corresponding `test()` in a spec file. Before finishing, verify that the count of `test(` calls across all spec files equals the count of `### TC-` entries in the test plan. If any TC has no spec, create it.

**API data validation** — always parse the response body and assert structure, sorting order, item count, or field values — not just the status code.

**Accessibility** — for every interactive element (button, input, tab, link, checkbox, radio, select, dialog, status/alert banner) always assert `toHaveAccessibleName()` and `toHaveRole()` where applicable, regardless of whether the AC mentions it. If the element lacks an accessible name or correct role — leave the assertion failing with `// FAIL: app bug — missing accessible name on [element]`.

**Requirements gap** — when requirements are genuinely unclear or the feature is not yet implemented, leave the test failing with `// FAIL: unclear requirement — [description]` above it. Never use `test.fixme()` or `|| true` as a workaround.

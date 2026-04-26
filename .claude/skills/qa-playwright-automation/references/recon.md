# Task 3 — RECON: Full Live Browser Sweep

Observe everything before writing any code.
Output: `[SUITE_SLUG]/recon.md` with complete evidence map.

**Browser tool**: `playwright-cli` skill via Bash.
**Session**: `-s=[SUITE_SLUG]-recon` (e.g. `-s=us-3-performance-overview-recon`)
**Working directory for all Bash calls**: `.playwright-output/`

**Refs**: each `snapshot` output includes `[ref=eNNN]` for every element. Use refs directly for `click`/`hover` — no separate locator generation step. After any navigation or interaction, refs reset — always snapshot before using a ref.

**2-failure rule**: if any command fails twice in a row for the same operation → STOP immediately. Report: `"playwright-cli [command] failed after 2 attempts: [error]. Aborting."` Do not try workarounds.

---

## Step 0: Write Recon Plan (0 browser calls)

Read every TC. For each TC answer: **"What does GENERATE need pre-collected to write this test's assertions without opening a browser?"**

Classify each TC by evidence type:

| Evidence type | The assertion needs… | Collect by… |
|---|---|---|
| **Presence** | Element visible in DOM | Initial snapshot — already done in Step 2 |
| **Computed style** | Exact color / size / layout value | `eval "() => window.getComputedStyle(el).[prop]"` |
| **DOM structure** | Child count, attribute value, inner hierarchy | `eval "() => document.querySelectorAll(...).length"` |
| **Post-action DOM** | What appears or changes after a user action | `click [ref]` → `snapshot` |
| **Post-action network** | URL + params the app sends after an action | `click [ref]` → `network` |
| **Hover result** | What appears on hover | `hover [ref]` → `eval` tooltip content |
| **State transition** | Before vs. after the same control used twice | `click [ref]` → record; `click [ref]` again → `network` |
| **Combined state** | Result of two controls applied together | `click [refA]` → record; `click [refB]` → `network` |
| **Mock schema** | Exact API response structure for `page.route()` | `eval "async () => { const r = await fetch('/api/...'); return JSON.stringify(await r.json()) }"` |
| **Viewport** | Layout behaviour at a narrower width | `resize [W] [H]` → `snapshot` |

**Deduplicate**: group TCs that need the same browser action — each unique action executes exactly once.

Write `.playwright-output/[SUITE_SLUG]/recon-plan.md`:

```
# Recon Plan — [SUITE_SLUG]

## Actions (deduplicated)
- [ ] Initial page load → TC-001, TC-003, TC-005 (Presence)
- [ ] Click filter button → TC-002 (Post-action network)
- [ ] Hover tooltip icon → TC-004 (Hover result)
...

## Known unknowns (need DOM to resolve)
- TC-006: locator for "Delete" button — not clear from spec
```

**Gate**: plan file saved before browser opens. Do not skip. Execute this plan during Steps 3–4.

---

## Step 1: Open Browser Session

```bash
cd .playwright-output
playwright-cli -s=[SESSION] open &
sleep 2
playwright-cli list
```

Verify `[SESSION]` appears in `list` output. If not → sleep 2s, retry `list` once. If still not → STOP: "Session failed to open."

---

## Step 2: Initial Page Load

Screenshots folder: `[SUITE_SLUG]/recon-screenshots/` inside `.playwright-output/`.
Naming: `[NN]-[slug].png` — e.g. `00-initial-load.png`, `01-hover-tooltip.png`.

```bash
playwright-cli -s=[SESSION] goto [BASE_URL]
playwright-cli -s=[SESSION] network
playwright-cli -s=[SESSION] snapshot
playwright-cli -s=[SESSION] screenshot --filename=[SUITE_SLUG]/recon-screenshots/00-initial-load.png
```

Check data is loaded:
- Main content has non-empty content → data loaded, continue
- Content is empty / skeleton / loading state → wait 2s, retry snapshot once
- Backend error visible in DOM → record FAIL evidence, continue recon for structural elements

Record baseline network requests from `network` output (filter to API endpoints).

**Incremental write**: append initial sections to `[SUITE_SLUG]/recon.md` now (Data Status, Network Evidence).

---

## Step 3: Static Element Map

For every element mentioned in the stories, scan the snapshot output and record:

```
[Element name from story]
  ref: eNNN
  locator: page.getByRole('button', { name: 'Submit' })
  found: true | false
  note: (if found: false — describe what was expected and what was in DOM instead)
```

Derive the Playwright locator from the snapshot role/name directly:
- `tab "Week" [selected] [ref=e47]` → `page.getByRole('tab', { name: 'Week' })`
- `heading "Physical Containers" [level=3] [ref=e230]` → `page.getByRole('heading', { name: 'Physical Containers', level: 3 })`

If element not found → do NOT try to find it via source code. Record `found: false` and move on.

**Incremental write**: append `## Locator Map` section to `[SUITE_SLUG]/recon.md` now.

---

## Step 4: Interaction Sweep

Execute every action from the evidence plan. For each: run the CLI command, observe the result, reset to clean state.

**Pattern for each interaction**:
```bash
# Perform action
playwright-cli -s=[SESSION] click eNNN
# Observe DOM
playwright-cli -s=[SESSION] snapshot
# Screenshot after any action that visibly changes the page
playwright-cli -s=[SESSION] screenshot --filename=[SUITE_SLUG]/recon-screenshots/[NN]-[action-slug].png
# Observe network (accumulates all requests since page load)
playwright-cli -s=[SESSION] network
```

Skip screenshot if the action only fires a network request with no DOM change.

**Optional `eval` helpers** — below are **examples only**; replace selectors, DOM logic, and URLs with what the suite under recon actually needs.

**Example — computed styles / arbitrary DOM read** (illustrative: chart bar `fill` values):
```bash
playwright-cli -s=[SESSION] eval "() => {
  const bars = document.querySelectorAll('.recharts-rectangle');
  return JSON.stringify([...new Set(Array.from(bars).map(b => b.getAttribute('fill')))]);
}"
```

**Example — `fetch` in page context for response shape** (mock schemas; use the real path/query from the story or OpenAPI, not this placeholder URL):
```bash
playwright-cli -s=[SESSION] eval "async () => {
  const r = await fetch('/api/v1/endpoint?param=value');
  return JSON.stringify(await r.json(), null, 2);
}"
```

**Incremental write**: append interaction sections to `[SUITE_SLUG]/recon.md` — only sections with data (Network Evidence, Interactions, State Transition, Combined State, Tooltip, Mock Schemas, Viewport).

---

## Step 5: Visual Measurements

For every element with a visual spec (color, size, count), run `eval` to measure and record the actual values. Compare to spec. Mark as match or mismatch.

**Incremental write**: append `## Visual Measurements` + `## DOM Structure Evidence` sections to `[SUITE_SLUG]/recon.md` now.

---

## Step 6: Close Session and Finalize Evidence Map

Close browser session:
```bash
playwright-cli -s=[SESSION] close
```

Append remaining sections to `[SUITE_SLUG]/recon.md` — only sections that have actual data (skip empty ones). Every entry must trace to a specific TC from the evidence plan. Nothing invented.

**Baseline template** — the `## …` headings below are the usual set; **add other sections** when the suite needs them (e.g. `## Console Evidence`, `## Accessibility`, `## WebSocket / SSE`, `## File download`, `## Auth / session storage`) as long as each row maps to a TC and records **observed** facts from this recon session — not guesses.

Include only headings that have real content:

```markdown
# Recon — [SUITE_SLUG]

## Data Status
- Loaded: yes/no
- Backend error: none / [error text]

## Locator Map
| Element | Locator | Found |
|---|---|---|
| [element name from story] | getByRole('[role]', { name: '[name]' }) | yes |
| [element name from story] | ... | no — not in DOM |

## Network Evidence
| Action | Actual URL captured |
|---|---|
| Page load | GET [full URL with all params] |
| [action description] | GET [full URL with all params] |

## Visual Measurements
| Element | Expected | Actual | Match |
|---|---|---|---|
| [element] | [spec value] | [measured value] | match / mismatch |

## Tooltip Evidence
(fill only if TCs test hover-triggered elements)
| Element | Content observed | Visible | Locator | Screenshot |
|---|---|---|---|---|
| [element name] | [text from eval] | yes / no | [role/locator] | `[SUITE_SLUG]/recon-screenshots/[NN]-hover-[slug].png` |

## DOM Structure Evidence
(fill only if TCs assert computed style, child count, or inner attributes)
| Element | Property evaluated | Result |
|---|---|---|
| [element name, view/state] | [property or query] | [measured value] |

## State Transition Evidence
(fill only if TCs test select → deselect, toggle on → off, or any two-click pattern)
| Element | State after 1st action | State after 2nd action | Network on 2nd action |
|---|---|---|---|
| [element] | [attribute/class observed] | [attribute/class observed] | [URL or "no request"] |

## Combined State Evidence
(fill only if TCs apply two independent controls together)
| Combination | Network URL captured |
|---|---|
| [control A] + [control B] | GET [full URL with all params] |

## Mock Schemas
(fill only for TCs that use page.route() — paste verbatim from eval fetch)
### [METHOD] [endpoint] — real response structure
```json
{ "field": "..." }
```
### Empty mock body (all arrays → [], all counts → 0)
```json
{ "field": [] }
```

## Viewport Evidence
(fill only if TCs test responsive behaviour)
| Width | Elements still visible | Overflow / clipping observed |
|---|---|---|
| [N]px | [list] | none / [description] |

## Known Spec Mismatches
(fill if recon reveals app behaves differently from spec — pre-mark as FAIL)
| TC | Spec says | App does | Verdict |
|---|---|---|---|
| TC-XXX | [expected] | [actual] | `// FAIL: app bug` |
```

---

## Recon Complete Gate

Before proceeding to GENERATE, verify every item from the evidence plan is recorded in `[SUITE_SLUG]/recon.md`:
- [ ] Browser session closed (`playwright-cli -s=[SESSION] close` confirmed)
- [ ] Screenshots saved to `[SUITE_SLUG]/recon-screenshots/` — initial load + every DOM-changing action + every hover
- [ ] Presence — locator map covers all elements from stories
- [ ] Post-action network — all API-triggering interactions recorded
- [ ] Computed style / DOM structure — all visual assertions have measured values
- [ ] Hover result — tooltip content captured via `eval` for every hover TC
- [ ] State transition — before/after recorded for every toggle/deselect TC
- [ ] Combined state — combined URL recorded for every multi-step TC
- [ ] Mock schema — real response body recorded via `eval fetch` for every `page.route()` TC
- [ ] Viewport — snapshot taken at each target width
- [ ] `[SUITE_SLUG]/recon.md` saved to `.playwright-output/`

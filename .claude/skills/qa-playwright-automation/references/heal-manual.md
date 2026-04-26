# Manual Healing Fallback

Triggered only when `heal.md` Step 3 detects healer used `test.fixme()` instead of `// FAIL:`.

---

## Steps

**1. Find all `test.fixme()` added by healer. For each, classify:**

- App bug — behavior contradicts AC (wrong output, missing element, wrong API response)
- Env bug — missing DB state, role, or external service
- Unclear requirement — AC too vague to write an assertion

All three categories must fail visibly. None warrant `test.fixme()`.

**2. Fix each improper `test.fixme()`:**
- Change `test.fixme(` → `test(`
- Add `// FAIL: [app bug | env bug | unclear requirement] — [description]` on the line above
- Do not touch the test body

**3. Keep all valid healer fixes** — locator updates, timing adjustments. Only revert the `test.fixme()` markers.

**4. Re-run and verify:**
- Selector-fixed tests → passing
- All `// FAIL:` tests → failing

Gate: no `test.fixme()` anywhere. All failures visible in report.

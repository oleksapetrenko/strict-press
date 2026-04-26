# Decomposition Rules — qa-test-case-creator

## Signal → Split Rule

| Signal in AC text | Action | Example |
|---|---|---|
| Lists separated by commas or semicolons | One assertion per list item | "columns: ID, Name, Status" → 3 assertions |
| Visual property mentioned (color, icon, style) | Separate assertion for the visual attribute | "red icon" → 2 (icon exists + icon is red) |
| Plural noun suggesting multiple instances (e.g. "descriptions", "options") | One assertion for single instance + one for multiple | "message(s)" → 2 (single, multiple) |
| Two verbs in one sentence (e.g. "displays X and navigates to Y") | Split into two assertions | 2 separate TCs |
| User action triggers an overlay element (dialog, modal, panel, tooltip, dropdown, notification, popover) | Always generate an explicit visibility assertion for the element: "element IS visible on page after action" — this must be a standalone assertion step, never implied | "click Shutdown → dialog appears" → TC: assert dialog is visible on screen |
| Each enum value has distinct visual meaning | One assertion per value | "status: pending/approved/rejected" → 3 |
| Negative condition present ("if no X, then Y") | Separate assertion for the absent state | "if no alerts, show dash" → 2 (with, without) |

---

## Example Decomposition

> **AC-1.5**: "a **red** alert icon is displayed in the Alerts column with a **tooltip** showing alert **description(s)** on hover"

Decomposes to:
1. Alert icon is visible in Alerts column when container has active alerts
2. Alert icon is **red** (color check)
3. Tooltip appears on hover
4. Tooltip shows the alert description (single)
5. Tooltip shows **all** descriptions when container has multiple alerts
6. No alert icon when container has no active alerts

Each becomes a separate test case or separate step with explicit assertion.

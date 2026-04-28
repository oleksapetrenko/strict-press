---
name: No emoji in UI
description: Do not use emoji or UTF icons in the web app UI — use text labels only
type: feedback
---

Do not use emoji or UTF icons in any web app UI elements (navigation, buttons, badges, cards, etc.). Use text labels only.

**Why:** User explicitly requested this during UX design review of the bottom tab bar.

**How to apply:** Any time you write Svelte components or UI code for the Strict Press web app, use plain text for all labels and icons. No 🏠, 📅, 🏋️, ✓, ✗, etc.
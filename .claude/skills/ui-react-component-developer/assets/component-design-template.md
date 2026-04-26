# Component Implementation Plan: [Component Name]

---

## 1. Scope

### 1.1 In Scope
- [ ] [Feature or behavior from requirements]
- [ ] [Feature or behavior from requirements]

### 1.2 Out of Scope
- [ ] [Visual element seen in Figma/image NOT mentioned in requirements]
- [ ] [Assumption or future enhancement excluded]

---

## 2. Visual Architecture

> **Visual source of truth:**
> - **Figma/image + requirements** → Figma/image for appearance, requirements for behavior
> - **Figma/image only** → Figma/image for everything
> - **Requirements only** → Requirements for behavior, project patterns for appearance
> - **Neither** → Stop and ask the user

* **Visual Reference:** [Figma URL or "screenshot provided"]
* **Layout & Spacing:** [Exact structure from design]
* **Typography:** [Font size, weight, line height from design]
* **Colors & Design Tokens:**

  > Token format and naming must match PROJECT_SPEC.MD exactly. Do not invent token names.

  | Visual Element | Design Value | Project Token |
  |---|---|---|
  | | | |

* **Variants:** [Generic semantic names only — primary, secondary, danger, success, warning, neutral]
* **Sizes:** [sm, md, lg — from design]

---

## 3. Component API

### 3.1 Props Interface

| Prop | Type | Default | Required | Description |
|------|------|---------|----------|-------------|
| | | | | |

```typescript
export interface [ComponentName]Props extends Omit<React.[Element]HTMLAttributes<HTML[Element]Element>, '...'> {

}
```

### 3.2 Ref Forwarding
- [ ] Needed? [Yes / No — reason]
- [ ] Exposes: [e.g., `focus()`, `scrollIntoView()`]

### 3.3 Accessibility Props
- [ ] ARIA attributes: [list]
- [ ] Keyboard behavior: [list]
- [ ] Focus management: [describe]

---

## 4. Variant Dimensions

| Dimension | Prop Name | Values | Source |
|-----------|-----------|--------|--------|
| Visual style | `variant` | | Figma |
| Size | `size` | | Figma |
| State | — | `isDisabled`, `isLoading`, `hasError` | Requirements |

---

## 5. States & Interactions

| State | Visual (from design) | Behavior (from requirements) | Prop / Logic |
|-------|---------------------|------------------------------|--------------|
| Default | | | |
| Hover | | | |
| Active | | | |
| Focus | | | |
| Disabled | | | `isDisabled` |
| Loading | | | `isLoading` |
| Error | | | `hasError` |

---

## 6. Composition Pattern

- [ ] **Simple** — single component
- [ ] **Compound** — `Parent.Child` pattern
- [ ] **Slots** — named prop regions
- [ ] **Render props / children as function**

[Describe structure and how consumers compose the component]

---

## 7. File Structure

```
[ComponentName]/
  ├── [ComponentName].tsx
  ├── [ComponentName].types.ts     (if types are shared)
  ├── [ComponentName].module.css   (if project uses CSS Modules)
  ├── use[ComponentName].ts        (if non-trivial logic extracted)
  ├── [ComponentName].test.tsx     (if testing configured)
  ├── [ComponentName].stories.tsx  (if Storybook configured)
  └── index.ts
```

* **Full paths relative to project root:**
  - `[path]/[ComponentName]/[ComponentName].tsx`
  - `[path]/[ComponentName]/index.ts`
* **Parent barrel file to update:** `[path]/index.ts`
* **Icons (if any):** `[project icons dir]/[IconName].tsx`

---

## 8. Design Tokens

> Token format and naming must match PROJECT_SPEC.MD exactly. Do not invent token names. Every value in this table must have a corresponding project token — no hardcoded values permitted.

| Spec | Design Value | Project Token |
|------|-------------|---------------|
| | | |

---

## 9. Dependencies

* **Internal components to reuse:** [List existing project components]
* **External package required:** [Package name, reason, alternatives]

> ⚠️ If a new package is required: use `AskUserQuestion` tool to request approval. Do NOT modify `package.json` without explicit user approval.

---

## 10. Implementation Checklist

Task 2 uses this as the source of truth. Do not begin implementation until all items are defined above.

1. [ ] Props interface matches §3.1
2. [ ] Variant dimensions match §4
3. [ ] All states from §5 implemented
4. [ ] Composition pattern from §6 applied
5. [ ] File structure from §7 created; parent barrel updated
6. [ ] All design tokens from §8 applied; no hardcoded values
7. [ ] Accessibility: ARIA, keyboard, focus from §3.3
8. [ ] JSDoc for component and all props
9. [ ] Unit tests (if testing configured)
10. [ ] Storybook stories (if Storybook configured)

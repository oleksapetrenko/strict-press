# Token Extraction Plan: [Design Name]

---

## 1. Scope

### 1.1 In Scope
- [ ] [Token category or set from requirements]
- [ ] [Token category or set from requirements]

### 1.2 Out of Scope
- [ ] [Visual element seen in Figma/image NOT mentioned in requirements]
- [ ] [Assumption or future enhancement excluded]

---

## 2. Token Sources

> **Visual source of truth:**
> - **Figma link + requirements** → Figma for token values, requirements for scope
> - **Figma link only** → Figma for everything
> - **Screenshots/images only** → Parse images for token values
> - **Requirements only** → Requirements drive definitions, project patterns for format
> - **Neither** → Stop and ask the user

* **Figma URL(s):** [URL or "none"]
* **Screenshots/images:** [provided / none]
* **Existing token files found:** [list file paths or "none"]

---

## 3. Project Token Format

> Token format and naming must match PROJECT_SPEC.MD exactly. Do not invent format or naming conventions.

| Property | Detected Value |
|---|---|
| Format | [CSS Variables / TypeScript Constants / JSON / SCSS / Tailwind Config] |
| Naming convention | [kebab-case / camelCase / SCREAMING_SNAKE_CASE] |
| Organization | [flat / nested / grouped by type] |
| Target file | [existing file path or new file path] |
| Merge strategy | [merge with existing / create new] |

---

## 4. Token Extraction Plan

| Category | Source | Priority | Expected Tokens |
|---|---|---|---|
| Colors | get_variable_defs | P1 | [list] |
| Colors | get_design_context | P2 | [list] |
| Typography | get_variable_defs | P1 | [list] |
| Spacing | get_design_context | P2 | [list] |
| Borders | assets (SVG) | P3 | [list] |
| Shadows | get_design_context | P2 | [list] |

---

## 5. File Structure

```
[target_directory]/
  ├── [token_file].[ext]    (new or merged)
  └── ...
```

* **Full paths relative to project root:**
  - `[path]/[token_file].[ext]`

---

## 6. Implementation Checklist

Task 2 uses this as the source of truth. Do not begin implementation until all items are defined above.

1. [ ] Figma data extracted (get_variable_defs for P1, get_design_context for P2)
2. [ ] Assets parsed from design context (P3)
3. [ ] Tokens merged following prioritization (P1 > P2 > P3)
4. [ ] Output format matches §3
5. [ ] Token naming matches project conventions from §3
6. [ ] Tokens written to target file from §5
7. [ ] Usage documentation added for asset-parsed tokens

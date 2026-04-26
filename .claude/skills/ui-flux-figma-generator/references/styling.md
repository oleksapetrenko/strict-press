# Styling Patterns — Flux CSS Classes

This project uses **Flux Design System** as the sole styling system. Do NOT use Tailwind, CSS Modules, styled-components, or plain CSS.

**Principle: no inline `style={}` for layout, spacing, typography, or colors — use Flux CSS classes and design tokens only.** Keep `style={}` only where no Flux class exists (e.g. text truncation, dynamic width, exact non-token value) and then use `var(--flux-*)` tokens; target ≤3 usages per file, each justified in a comment. **For tables use only Flux** (FluxDataTable or `.flux-table` + Flux classes) — do not invent custom table CSS. Custom CSS class only in **extreme cases** when no Flux class exists at all.

## ALWAYS Rules

**ALWAYS** use Flux CSS utility classes for layout, spacing, and typography — they are the design tokens for this project

**ALWAYS** use `.flux-flex`, `.flux-flex-col`, `.flux-flex-row` for flex containers — never `style={{ display: 'flex' }}`

**ALWAYS** use `.flux-gap-*` for gaps — never `style={{ gap }}`

**ALWAYS** use `.flux-pad-*`, `.flux-pad-t-*`, `.flux-pad-r-*`, `.flux-pad-b-*`, `.flux-pad-l-*` for padding — never `style={{ padding }}`

**ALWAYS** use `.flux-marg-*`, `.flux-marg-t-*`, `.flux-marg-r-*` etc. for margin — never `style={{ margin }}`

**ALWAYS** use `.flux-text-body`, `.flux-text-small`, `.flux-text-heading-sm` etc. for typography — never `style={{ fontSize }}`

**ALWAYS** use `.flux-font-semibold`, `.flux-font-bold` etc. for font weight — never `style={{ fontWeight }}`

**ALWAYS** use a wrapper with class `.flux-text-bold` (e.g. `<span className="flux-text-bold">`) for bold text — never `<strong>` (it is not styled as bold in this project)

**ALWAYS** use `.flux-elevation-*` for shadows/elevation — never `style={{ boxShadow }}`

**ALWAYS** use `.flux-border`, `.flux-border-*` for borders — never inline border styles

**ALWAYS** use `.flux-align-left`, `.flux-align-center`, `.flux-align-right` for text alignment — never `style={{ textAlign: 'left'|'center'|'right' }}`

**ALWAYS** use `.flux-icon-color-*` classes for icon colors — never `style={{ color }}` on `<FluxIcon>`

**ALWAYS** use `var(--flux-color-*)` tokens in `style={}` only when no Flux color class exists

**ALWAYS** use `var(--flux-spacing-*)` tokens in `style={}` only when the exact spacing value has no `.flux-*` class equivalent

**ALWAYS** run style audit after implementation — replace every `style={}` that has a Flux class equivalent

**ALWAYS** document every remaining `style={}` with an inline comment explaining why no Flux class covers it

## NEVER Rules

**NEVER** use Tailwind classes

**NEVER** use CSS Modules (`.module.css`)

**NEVER** use styled-components or emotion

**NEVER** use plain CSS files for component styles

**NEVER** hardcode hex/rgb/hsl colors — use `var(--flux-color-*)` tokens

**NEVER** hardcode pixel spacing values where a `.flux-pad-*` / `.flux-marg-*` / `.flux-gap-*` class exists

**NEVER** hardcode font-size or font-weight values — use Flux typography classes

**NEVER** use inline `style={{ display: 'flex' }}`, `style={{ flexDirection }}`, `style={{ gap }}`, `style={{ padding }}`, `style={{ margin }}`, `style={{ fontSize }}`, `style={{ fontWeight }}`, `style={{ textAlign }}` when a Flux class covers the same property (use `.flux-align-left` / `.flux-align-center` / `.flux-align-right` for text alignment)

**NEVER** use `<strong>` for bold text — use `<span className="flux-text-bold">` (or `flux-text-* flux-text-bold` with the right text size class)

**NEVER** add a custom CSS class for table styling — use only Flux (FluxDataTable or `.flux-table` + Flux classes).

## Acceptable `style={}` Uses (≤3 per file)

The following are the **only** valid reasons to keep `style={}`:

```tsx
// ✅ Text truncation (no Flux class)
style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}

// ✅ Fixed layout constraint with no token equivalent
style={{ minWidth: 200, maxWidth: 320 }}

// ✅ Exact pixel value with no Flux spacing token match
style={{ paddingTop: 2 }}

// ✅ Dynamic value from props (can't be expressed as a static class)
style={{ width: `${progress}%` }}
```

## Reference — Key Flux Classes

| Need | Class |
|---|---|
| Flex row | `flux-flex flux-flex-row` |
| Flex col | `flux-flex flux-flex-col` |
| Gap small | `flux-gap-sm` |
| Gap medium | `flux-gap-md` |
| Pad medium | `flux-pad-md` |
| Pad large | `flux-pad-lg` |
| Body text | `flux-text-body` |
| Small text | `flux-text-small` |
| Semibold | `flux-font-semibold` |
| Bold | `flux-text-bold` (use instead of `<strong>`) |
| Elevation | `flux-elevation-1` |
| Border | `flux-border` |
| Text align left | `flux-align-left` |
| Text align center | `flux-align-center` |
| Text align right | `flux-align-right` |
| Icon warning | `flux-icon-color-warning` |
| Skeleton | `flux-skeleton` |

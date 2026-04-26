# Accessibility Patterns

## ALWAYS Rules

**ALWAYS** ensure WCAG 2.x compliance: ARIA attributes, keyboard navigation, focus management, colour contrast, reduced motion

**ALWAYS** use `aria-label` on icon-only `FluxButton` elements — the button has no visible text, so the label is mandatory

**ALWAYS** use `aria-labelledby` or `aria-describedby` for form inputs without visible labels

**ALWAYS** use `aria-expanded` on `FluxButton` that toggles collapsible content

**ALWAYS** use `aria-hidden="true"` on purely decorative `<FluxIcon>` (e.g. a visual divider icon, not a meaningful status icon)

**ALWAYS** use `aria-live` for dynamic content updates (e.g. a loading/error message area)

**ALWAYS** use `aria-invalid` for form validation errors

**ALWAYS** use `aria-required` for required form fields

**ALWAYS** use semantic HTML — `<button>`, `<nav>`, `<form>`, correct heading hierarchy — never `<div onClick>`

**ALWAYS** ensure tab order follows logical visual flow

**ALWAYS** ensure Escape key closes modals/dialogs

**ALWAYS** ensure Arrow keys navigate lists and menus

**ALWAYS** ensure Enter/Space activates interactive elements

**ALWAYS** trap focus within a modal/drawer while it is open

**ALWAYS** return focus to the trigger element when a modal/drawer closes

**ALWAYS** maintain minimum colour contrast: 4.5:1 for body text, 3:1 for large text and UI components

## NEVER Rules

**NEVER** omit `aria-label` on an icon-only `FluxButton`

**NEVER** omit `aria-expanded` on a button that toggles collapsible content

**NEVER** omit focus indicators on interactive elements

**NEVER** allow focus to escape an open modal

**NEVER** use colour alone to convey information (always pair with text, icon, or pattern)

**NEVER** add redundant ARIA to Flux components that already manage their own ARIA internally (e.g. `FluxTooltip` manages its own `role="tooltip"`)

## Flux-Specific Notes

- `FluxButton` renders a native `<button>` — keyboard and focus behaviour is inherited; only add ARIA when needed for semantics
- `FluxIcon` is decorative by default; add `aria-hidden="true"` when the icon conveys no meaning beyond decoration
- When an icon-only button conveys meaning (e.g. "Delete", "Edit", "More options"), that meaning MUST be in `aria-label`

**Example — Icon-only button**:
```tsx
<FluxButton variant="tertiary" shape="square" size="sm" onClick={onDelete} aria-label="Delete item">
  <FluxIcon icon="delete" v2 size="scale" />
</FluxButton>
```

**Example — Decorative icon**:
```tsx
<FluxIcon icon="arrow_forward" v2 aria-hidden="true" />
```

**Example — Meaningful status icon**:
```tsx
<FluxIcon icon="warning" v2 className="flux-icon-color-warning" aria-label="Warning" />
```

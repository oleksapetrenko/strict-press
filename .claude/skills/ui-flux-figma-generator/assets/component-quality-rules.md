# Component Quality Rules

Used by `ui-flux-figma-generator` during Task 5 (Refactor), Task 6 (Rules Validation), and Task 7 (Validate).
Each rule must be checked against all generated `.tsx` files before the skill outputs "PASSED".

## Rules Table

| Counter | Rule Name |
|---------|-----------|
| 1 | Every `<FluxIcon>` has the `v2` attribute — `<FluxIcon icon="name" v2 />` |
| 2 | Icon names are verified against Material Icons v2 (WebFetch `fonts.google.com/icons?icon.query=[name]`), not guessed from Figma layer names |
| 3 | `iconOnly` prop is NEVER used on `FluxButton` |
| 4 | `leadingIcon` and `trailingIcon` props are NEVER used on `FluxButton` |
| 5 | Icon-only buttons use `shape="square"` or `shape="round"` with `<FluxIcon>` passed as `children` |
| 6 | Icon-only buttons have an `aria-label` attribute |
| 7 | Icon colors use `.flux-icon-color-*` classes, not inline `style={{ color }}` |
| 8 | Spinning/loading icons use the `spin` prop on `<FluxIcon>`, not CSS animation |
| 9 | No inline `style={{ display: 'flex' }}` — use `.flux-flex` class |
| 10 | No inline `style={{ flexDirection }}` — use `.flux-flex-col` / `.flux-flex-row` class |
| 11 | No inline `style={{ gap }}` — use `.flux-gap-*` class |
| 12 | No inline `style={{ padding }}` — use `.flux-pad-*` class |
| 13 | No inline `style={{ margin }}` — use `.flux-marg-*` class |
| 14 | No inline `style={{ fontSize }}` — use `.flux-text-*` class |
| 15 | No inline `style={{ fontWeight }}` — use `.flux-font-*` class |
| 16 | Style audit completed — ≤3 `style={}` usages remain, each justified in a comment |
| 17 | No hardcoded hex/rgb colors — use `var(--flux-color-*)` tokens or Flux color classes |
| 18 | No hardcoded pixel spacing values where a Flux spacing token/class exists |
| 19 | TypeScript props interface covers ALL Figma variant axes (every `boolean` and union prop) |
| 19b | All displayed content (lists, sections, table rows, labels/values) is received via props; no mock or hardcoded content in the component file — mock data only in stories, passed via `args` |
| 20 | Every exported symbol (component, type) has a JSDoc comment |
| 21 | Import paths use relative imports unless `@` alias is confirmed in `vite.config.ts` |
| 22 | No new npm dependencies introduced |
| 23 | No custom button/badge/icon/input components created when a Flux wrapper exists |
| 24 | `FluxCard` used for card/container elements — not a custom `<div>` with `box-shadow` |
| 25 | `FluxBadge` used for status indicators — not a custom styled `<span>` |
| 26 | Wrapper props used correctly (checked against actual wrapper `.tsx` prop interface) |
| 27 | Storybook story exists for every Figma variant (when `@storybook/*` is in `package.json`) |
| 28 | Component renders in browser without console errors |
| 29 | Visual output matches Figma design for each variant |
| 30 | Accessibility: form elements have associated labels; interactive elements have ARIA where needed |

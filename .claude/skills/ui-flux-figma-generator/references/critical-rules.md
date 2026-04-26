# Critical Rules — ABSOLUTE PROHIBITIONS

**Principle:** Do not force what is not intended — do not use a wrapper, pattern, or API for something it is not designed for. If the design or the wrapper’s API does not support it, use the appropriate fallback (e.g. native table + Flux classes, or a CSS class) instead of squeezing the design into the wrong abstraction.

## File Organisation

**NEVER** modify App.tsx, Home.tsx, existing pages, or any routes

**NEVER** modify index.html, package.json, vite.config, tsconfig, or any config file

**NEVER** create redundant infrastructure files (README, examples, etc.) unless explicitly requested

**NEVER** modify existing components

**NEVER** nest components inside other component folders (e.g. NOT `Card/icons/`)

**NEVER** place files with different name prefixes in the same folder — all files in a folder must share the component prefix (`PatientCard/PatientCard.tsx`, `PatientCard/PatientCard.types.ts` ✅ — `PatientCard/StatusIcon.tsx` ❌)

**ALWAYS** create a folder for every component

**ALWAYS** create barrel exports (`index.ts`) in every component folder

**ALWAYS** follow the existing project folder structure (check `FOLDER.md` if present)

**ALWAYS** keep files ≤150 lines — extract sub-components or helpers if exceeded

## Flux Component Usage

**NEVER** create custom button, badge, icon, input, card, or tooltip components when a Flux wrapper exists in the project's `wrappers/` directory

**NEVER** use `iconOnly` prop on `FluxButton` — it suppresses ALL children including `<FluxIcon>`, making buttons visually empty

**NEVER** use `leadingIcon` or `trailingIcon` props on `FluxButton` — they render `<FluxIcon>` without `v2`, producing the wrong icon font

**NEVER** use `<FluxIcon>` without the `v2` attribute

**NEVER** guess icon names — verify every icon against Material Icons v2 before use

**ALWAYS** use Flux wrapper props as defined in the wrapper's `.tsx` file — do not invent props that don't exist

**ALWAYS** use `shape="square"` or `shape="round"` for icon-only buttons, and pass the icon as `children`

**ALWAYS** use the icon's correct Material Icons v2 name (e.g. `more_vert` not `more_vertical`, `delete` not `trash`)

## Storybook

**ALWAYS** create Storybook stories when `@storybook/*` is present in `package.json`

**ALWAYS** create one story per Figma variant discovered

**NEVER** create a Storybook story for a variant not discovered in the Figma design

## Imports

**NEVER** use `@/` path alias unless confirmed present in `vite.config.ts`

**ALWAYS** use relative imports when no alias is configured

**NEVER** add new npm dependencies without explicit user approval

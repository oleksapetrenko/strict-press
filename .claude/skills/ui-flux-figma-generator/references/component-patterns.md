# Component Patterns

## Standard folder structure

```
ComponentName/
  ├── ComponentName.tsx          (component implementation)
  ├── ComponentName.types.ts     (TypeScript interfaces/types)
  ├── ComponentName.stories.tsx  (Storybook, if @storybook/* in package.json)
  └── index.ts                   (barrel export)
```

No `.module.css` — this project uses Flux CSS utility classes, not CSS Modules.

## ALWAYS Rules

**ALWAYS** follow single responsibility — one component per file

**ALWAYS** limit JSX nesting to no more than 3 levels; extract sub-components when deeper

**ALWAYS** use Figma design as the source of truth when provided

**ALWAYS** design components as reusable and generic — use neutral/semantic variant values (`success`, `warning`, `neutral`) not business-domain strings

**ALWAYS** pass all displayed data into the component via props (lists, table rows, section titles, field labels/values). The component only renders what it receives; callers supply the data. This makes the component reusable with any data.

**ALWAYS** keep mock/demo data only in Storybook stories (and temporary test pages): define constants in the story file and pass them via `args`. The component file must not contain or import mock data.

**ALWAYS** extract generic patterns from Figma designs, not specific content or labels

**ALWAYS** export types from a separate `.types.ts` file

**ALWAYS** create a barrel `index.ts` in the component folder

**ALWAYS** check `FOLDER.md` for project-specific output conventions before creating files

**ALWAYS** use Flux wrappers from the project's `wrappers/` directory instead of recreating equivalent components

**ALWAYS** check the wrapper's `.tsx` file before using it — verify available props and their accepted values

**ALWAYS** create one Storybook story per Figma variant (when Storybook is configured)

## NEVER Rules

**NEVER** create a custom button, badge, icon, input, card, or any component for which a Flux wrapper already exists

**NEVER** nest component folders (e.g. NOT `PatientCard/StatusBadge/`)

**NEVER** put files with different name prefixes in the same folder

**NEVER** use Figma image URLs directly in code — Figma MCP image assets expire after 7 days; download and save them locally before use

**NEVER** create domain-specific label constants (e.g. `const LABELS = { admin: 'Admin' }`) — use generic props instead

**NEVER** put mock data or hardcoded content (lists, table data, section content) inside the component file — only in stories (via `args`) or test pages. The component must accept all such data via its props interface.

## Flux Reuse Pattern

Before creating any UI element, check the wrapper map loaded in Task 1 BOOTSTRAP:

```
UI element needed → Is there a wrapper in wrappers/index.ts?
  YES → Use the wrapper. Read its .tsx to confirm props.
  NO  → Is there a .flux-* CSS pattern (e.g. checkbox, skeleton)?
      YES → Use the CSS pattern.
      NO  → Create a minimal custom component. Document why no Flux equivalent.
```

**Example — component using Flux wrappers**:
```tsx
import { FluxCard, FluxBadge, FluxButton, FluxIcon } from '../../shared/components/wrappers';
import type { PatientCardProps } from './PatientCard.types';

export const PatientCard = ({ name, isActive, onRefill }: PatientCardProps): JSX.Element => (
  <FluxCard className="flux-pad-md flux-flex flux-flex-col flux-gap-sm">
    <span className="flux-text-body flux-font-semibold">{name}</span>
    <FluxBadge variant={isActive ? 'success' : 'neutral'}>
      {isActive ? 'Active' : 'Inactive'}
    </FluxBadge>
    <FluxButton variant="primary" size="sm" onClick={onRefill}>
      <FluxIcon icon="sync" v2 size="scale" /> Refill
    </FluxButton>
  </FluxCard>
);
```

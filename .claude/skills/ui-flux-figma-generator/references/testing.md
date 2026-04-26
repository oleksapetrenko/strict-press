# Testing Patterns

## ALWAYS Rules

**ALWAYS** write tests only if a testing framework is pre-configured (check `package.json` for `jest`, `vitest`, `@testing-library/react`)

**ALWAYS** use React Testing Library queries in priority order:
1. `getByRole` (preferred — semantic)
2. `getByLabelText`
3. `getByPlaceholderText`
4. `getByText`
5. `getByDisplayValue`
6. `getByTestId` (last resort)

**ALWAYS** test user interactions: click events (not state), form submissions (not function calls), keyboard events (not focus state)

**ALWAYS** test compound components together

**ALWAYS** create one Storybook story per Figma variant when `@storybook/*` is in `package.json`

**ALWAYS** use realistic mock data in Storybook stories — not placeholder strings like "Lorem ipsum". Define mock data as constants in the **story file** and pass them to the component via **`args`** (e.g. `args: { items: mockItems, title: 'Example' }`). The component must accept the same data via its props — this keeps the component reusable and documents its API.

**ALWAYS** name Storybook stories to match their Figma variant (e.g. `ActiveState`, `InactiveState`, `ExpandedRow`)

**ALWAYS** add JSDoc to each Storybook story explaining the variant it represents

## NEVER Rules

**NEVER** test component state directly

**NEVER** test private methods or internal utilities

**NEVER** create a Storybook story that does not correspond to a discovered Figma variant

## Storybook Story Structure

Mock data lives in the story file and is passed via `args`. The component receives all data via props (no internal constants). This makes the component reusable: in the app, the parent passes real data the same way stories pass mock data.

```typescript
import type { Meta, StoryObj } from '@storybook/react';
import { PatientCard } from './PatientCard';

const meta = {
  title: 'Components/PatientCard',
  component: PatientCard,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof PatientCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Active state — Exception badge, Refill button visible */
export const ActiveState: Story = {
  args: { isActive: true, patientName: 'John Smith', status: 'exception' },
};

/** Inactive state — Inactive badge, Request Refill button */
export const InactiveState: Story = {
  args: { isActive: false, patientName: 'Jane Doe', status: 'inactive' },
};
```

For components that display lists, tables, or sections: define mock arrays/objects in the story file (e.g. `const mockSections = [...];`) and pass them in `args`: `args: { sections: mockSections }`. The component's props interface must accept that shape so callers can pass real data the same way.

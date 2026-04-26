# TypeScript Patterns

## ALWAYS Rules

**ALWAYS** use PascalCase for components and types (`PatientCard`, `PatientCardProps`)

**ALWAYS** use camelCase for variables and functions (`handleClick`, `isDisabled`)

**ALWAYS** use UPPER_SNAKE_CASE for constants (`MAX_WIDTH`, `DEFAULT_DELAY`)

**ALWAYS** use TypeScript interfaces for component props

**ALWAYS** use `is`, `has`, `should`, or `disabled/enabled` prefixes for boolean props (`isDisabled`, `isLoading`, `hasError`)

**ALWAYS** use `on` prefix for event handlers (`onClick`, `onChange`, `onSubmit`)

**ALWAYS** use simple semantic names for variants (`variant`, `size`, `intent`) — separate prop per dimension, never combined

**ALWAYS** provide default values for optional props

**ALWAYS** use explicit types and avoid `any`

**ALWAYS** use discriminated unions for variant-based props that control different UI shapes

**ALWAYS** use explicit return types on component functions

**ALWAYS** use `as const` for literal type arrays

**ALWAYS** use `Omit` or `Pick` when extending HTML element props

**ALWAYS** define variant types using the Flux wrapper's actual accepted values — check the wrapper `.tsx` file, do not invent values

**ALWAYS** use `React.ComponentProps<typeof FluxButton>` or similar when you need to forward all Flux wrapper props

## NEVER Rules

**NEVER** use `any` type

**NEVER** omit `displayName` when using `forwardRef`

**NEVER** omit explicit return types on exported component functions

**NEVER** re-define variant values that already exist on the Flux wrapper — import or reference them

**Example — Props interface for a Flux-based component**:
```typescript
interface PatientCardProps {
  patientName: string;
  isActive: boolean;
  status: 'exception' | 'inactive' | 'pending';
  onRefill?: () => void;
  className?: string;
  'data-testid'?: string;
}
```

**Example — Discriminated union for variant-controlled UI**:
```typescript
type StatusBadgeProps =
  | { status: 'active'; refillCount: number }
  | { status: 'inactive'; reactivationDate?: string };
```

**Example — as const for variant lists**:
```typescript
const BADGE_VARIANTS = ['success', 'warning', 'neutral', 'error'] as const;
type BadgeVariant = typeof BADGE_VARIANTS[number];
```

**Example — Extending Flux wrapper props**:
```typescript
interface CustomButtonProps extends Pick<React.ComponentProps<typeof FluxButton>, 'onClick' | 'disabled'> {
  label: string;
  isLoading?: boolean;
}
```

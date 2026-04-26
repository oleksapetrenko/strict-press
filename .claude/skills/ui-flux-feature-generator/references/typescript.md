# TypeScript Patterns

**ALWAYS** use TypeScript interfaces for component props and API contracts

**ALWAYS** use is, has, disabled, or enabled prefix for boolean props

**ALWAYS** use on prefix for event handlers (onClick, onChange, onSubmit)

**ALWAYS** use separate props for each dimension (variant, size, intent)

**ALWAYS** provide default values for optional props

**ALWAYS** accept base props: className, id, data-testid, style

**ALWAYS** use explicit types; NEVER use any; use unknown with type guards when type is unknown

**ALWAYS** use discriminated unions for variant types

**ALWAYS** use explicit return types for public functions and components

**ALWAYS** use as const for literal types in variants

**ALWAYS** use Omit or Pick when extending base HTML props

**ALWAYS** use exhaustive checks with never for union types

**ALWAYS** define shared types in types/ when used across features

**NEVER** omit displayName when using forwardRef

**NEVER** use inline object types for function return values — use explicit interfaces

# Type Safety (TypeScript)

## Contents
- [Static Type Checking](#static-type-checking)
- [TypeScript Configuration](#typescript-configuration)
- [Static Analysis](#static-analysis)
- [Runtime Type Validation](#runtime-type-validation)
- [Nullable Types](#nullable-types)
- [Type Inference vs Explicit Types](#type-inference-vs-explicit-types)

---

## Static Type Checking

**Check:**
- [ ] `strict` mode enabled in `tsconfig.json`
- [ ] Type checker runs before commits
- [ ] Build succeeds with zero type errors

**Red Flags:**
- `any` type overused
- `@ts-ignore` / `@ts-expect-error` without justification
- `as` type assertions used to silence errors

**Example:**
```typescript
// Bad
function process(data: any): any { }

// Bad
const result = dangerousOperation() as ExpectedType;

// Good
function process(data: UserData): ProcessedResult { }
```

---

## TypeScript Configuration

**Verify presence:**
- [ ] `tsconfig.json` with strict mode enabled
- [ ] Type checking in CI/CD pipeline
- [ ] `noUncheckedIndexedAccess` enabled

**Recommended `tsconfig.json` settings:**
```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true,
    "exactOptionalPropertyTypes": true
  }
}
```

**Example:**
```typescript
function calculateTotal(items: Item[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

---

## Static Analysis

**Check:**
- [ ] ESLint with `@typescript-eslint` configured
- [ ] Code passes static analysis checks

**Use:**
- `tsc --noEmit` for type checking
- `@typescript-eslint/eslint-plugin` for type-aware lint rules
- `eslint-plugin-import` for import hygiene

**Red Flags:**
- No ESLint configured
- `eslint-disable` comments overused
- Type-aware rules not enabled

---

## Runtime Type Validation

**Check:**
- [ ] Input validation at boundaries (API handlers, external data)
- [ ] TypeScript type guards for uncertain data

**Example:**
```typescript
interface User {
  id: string;
  email: string;
}

function isUser(obj: unknown): obj is User {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'email' in obj &&
    typeof (obj as User).id === 'string' &&
    typeof (obj as User).email === 'string'
  );
}

if (isUser(data)) {
  console.log(data.email); // TypeScript knows data is User
}
```

---

## Nullable Types

**Check:**
- [ ] `strictNullChecks` enabled (included in `strict`)
- [ ] Optional chaining (`?.`) used appropriately
- [ ] Nullish coalescing (`??`) preferred over `||` for defaults

**Bad:**
```typescript
function getUserName(user: User): string {
  return user.profile.name; // Crashes if profile is undefined
}
```

**Good:**
```typescript
function getUserName(user: User): string | undefined {
  return user.profile?.name;
}
```

---

## Type Inference vs Explicit Types

**Check:**
- [ ] Appropriate balance between inference and explicit types
- [ ] Exported functions have explicit return types
- [ ] Complex types are annotated

**When to use explicit types:**
- Function parameters
- Exported function return types
- Complex objects / generics
- Public API surfaces

**When inference is OK:**
- `const` variable assignments
- Private helper functions
- Obvious types (`const count = 0`)

**Good:**
```typescript
export function calculateTotal(items: Item[]): number {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  return subtotal * 1.1;
}
```

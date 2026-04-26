# UI React Component Developer — Examples

Code examples referenced from [rules.md](rules.md).

---

## Component Patterns

### Standard component structure
```
ComponentName/
  ├── ComponentName.tsx
  ├── ComponentName.test.tsx (if needed)
  ├── ComponentName.module.css (or Tailwind classes)
  ├── ComponentName.types.ts (if needed)
  ├── useComponentName.ts (if needed)
  └── index.ts
```

### Compound Components
```tsx
const Dialog = ({ children }) => { ... };
Dialog.Title = ({ children }) => <h2>{children}</h2>;
Dialog.Content = ({ children }) => <div>{children}</div>;
Dialog.Footer = ({ children }) => <footer>{children}</footer>;
```

### Types placement
```tsx
// Props types stay with component (ButtonProps in Button.tsx)
interface ButtonProps { variant: 'primary' | 'secondary'; ... }

// Unrelated/shared types in separate file
export type { SharedFormState, ValidationResult } from './form.types';
```

### Composition patterns
```tsx
// Render props
<Component render={(data) => <CustomUI data={data} />} />

// Children as function
<Component>{(data) => <CustomUI data={data} />}</Component>

// Slots
<Component header={<Header />} footer={<Footer />} />
```

### No inline utility components
```tsx
// Bad — spinner implemented inline inside Button
const Button = ({ isLoading, children }: ButtonProps) => (
  <button>
    {isLoading ? (
      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
      </svg>
    ) : children}
  </button>
);

// Good — use a separate Spinner component
import { Spinner } from '../Spinner';

const Button = ({ isLoading, children }: ButtonProps) => (
  <button>
    {isLoading ? <Spinner size="sm" /> : children}
  </button>
);
```

### List keys
```tsx
// Noncompliant — array index is not stable
function generateButtons(props: { buttons: { number: number }[] }) {
  return props.buttons.map((button, index) => (
    <Button key={index}>{button.number}</Button>
  ));
}

// Compliant — use explicit unique identifier
function generateButtons(props: { buttons: { number: number }[] }) {
  return props.buttons.map((button) => (
    <Button key={button.number}>{button.number}</Button>
  ));
}

// Compliant — no unique attribute: concatenate properties or create dedicated ID
function generateRows(props: { rows: { name: string; date: string }[] }) {
  return props.rows.map((row) => (
    <tr key={`${row.name}-${row.date}`}>{/* ... */}</tr>
  ));
}
```

### JSX nesting — 3-level limit
```tsx
// Bad — 4+ levels deep
const Card = () => (
  <div className="card">              {/* Level 1 */}
    <div className="card-body">        {/* Level 2 */}
      <div className="card-section">   {/* Level 3 */}
        <div className="card-meta">    {/* Level 4 — violation */}
          <span>{date}</span>
        </div>
      </div>
    </div>
  </div>
);

// Good — extracted sub-component
const CardMeta = ({ date }: CardMetaProps) => (
  <div className="card-meta">
    <span>{date}</span>
  </div>
);

const Card = () => (
  <div className="card">              {/* Level 1 */}
    <div className="card-body">        {/* Level 2 */}
      <div className="card-section">   {/* Level 3 */}
        <CardMeta date={date} />
      </div>
    </div>
  </div>
);
```

### Folder structure — sub-components
```
// Allowed — all files share the "Table" prefix
Table/
  ├── Table.tsx
  ├── TableRow.tsx
  ├── TableCell.tsx
  ├── TableHeader.tsx
  └── index.ts

// NOT allowed — AlertIcon and Tag are unrelated to Table
Table/
  ├── Table.tsx
  ├── TableRow.tsx
  ├── AlertIcon.tsx    ← move to icons/
  ├── Tag.tsx          ← move to Tag/
  └── index.ts
```

---

## Code Quality

### Nested ternary
```ts
// Noncompliant
function getReadableStatus(job: Job) {
  return job.isRunning() ? "Running" : job.hasErrors() ? "Failed" : "Succeeded";
}

// Compliant
function getReadableStatus(job: Job) {
  if (job.isRunning()) return "Running";
  return job.hasErrors() ? "Failed" : "Succeeded";
}
```

**Exception**: This rule does not apply in JSX expressions for conditional rendering and conditional attributes:
```tsx
return (
  <>
    {isLoading ? <Loader active /> : <Panel label={isEditing ? 'Open' : 'Not open'}>...</Panel>}
  </>
);
```

### Nested template literals
```ts
// Noncompliant — nested template strings reduce readability
const color = "red";
const count = 3;
const message = `I have ${color ? `${count} ${color}` : count} apples`;

// Compliant — move nested template into separate statement
const color = "red";
const count = 3;
const apples = color ? `${count} ${color}` : count;
const message = `I have ${apples} apples`;
```

### Cognitive complexity (S3776)
Keep function Cognitive Complexity ≤ 15. Complexity increases with conditionals, nesting, loops, and logical operators. Refactor by extracting logic into separate functions, using early returns, and reducing nesting.

```ts
// Noncompliant — high complexity: many nested conditionals
function processOrder(order: Order) {
  if (order) {
    if (order.items) {
      for (const item of order.items) {
        if (item.valid) {
          if (item.quantity > 0) {
            if (item.inStock) {
              // ... more nesting
            }
          }
        }
      }
    }
  }
}

// Compliant — extract logic, use early returns
function processOrder(order: Order) {
  if (!order?.items?.length) return;
  for (const item of order.items) {
    processValidItem(item);
  }
}
function processValidItem(item: OrderItem) {
  if (!item.valid || item.quantity <= 0 || !item.inStock) return;
  // ... logic
}
```

---

## TypeScript

### Type narrowing
```ts
interface UserName { name: string }

// Noncompliant — unnecessary ! and as
function getName(x?: string | UserName) {
  if (x) {
    console.log("Getting name for " + x!);
    if (typeof x === "string") return x as string;
    return (x as UserName).name;
  }
  return "NoName";
}

// Compliant — compiler narrows type; no casts needed
function getName(x?: string | UserName) {
  if (x) {
    console.log("Getting name for " + x);
    if (typeof x === "string") return x;
    return x.name;
  }
  return "NoName";
}
```

### TypeScript inference for components
```typescript
const Button = ({ children, ...props }: ButtonProps) => {
  return <button {...props}>{children}</button>;
};
```

### as const for literal types
```typescript
const VARIANTS = ['primary', 'secondary', 'danger'] as const;
type Variant = typeof VARIANTS[number]; // 'primary' | 'secondary' | 'danger'
```

### Generic types
```typescript
interface SelectProps<T extends string> {
  options: T[];
  value: T;
  onChange: (value: T) => void;
}
```

### Extending base HTML props
```typescript
interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
}
```

### Simple string literal union (when props are shared)
```typescript
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}
```

### Discriminated union (when props differ by variant)
```typescript
type ButtonProps =
  | { variant: 'primary'; primaryAction: () => void }
  | { variant: 'secondary'; secondaryAction: () => void };
```

### Component props (add only needed base props)
```typescript
interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  onClick?: () => void;
  className?: string;  // Add when styling is needed
  'data-testid'?: string;  // Add when testing
}
```

### Separate props per dimension
```tsx
// Bad — combined prop mixes two dimensions
interface BadButtonProps {
  type: 'primary-large' | 'primary-small' | 'secondary-large' | 'secondary-small';
}

// Good — separate prop for each dimension
interface ButtonProps {
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
}
```

### Domain-specific constants vs generic variants
```tsx
// Bad — domain-specific content baked into the component
const ROLE_LABELS = { admin: 'Admin', editor: 'Editor', viewer: 'Viewer' };
const Badge = ({ role }: { role: keyof typeof ROLE_LABELS }) => (
  <span>{ROLE_LABELS[role]}</span>
);

// Good — generic variant, consumer provides content
interface BadgeProps {
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  children: React.ReactNode;
}
const Badge = ({ variant = 'primary', children }: BadgeProps) => (
  <span className={styles[variant]}>{children}</span>
);
```

---

## Styling

### Stories: use Tailwind classes instead of inline styles
```tsx
// Good
<Story decorators={[(Story) => <div className="w-80"><Story /></div>]} />

// Bad
<Story decorators={[(Story) => <div style={{ width: 320 }}><Story /></div>]} />
```

---

## Accessibility

### Semantic HTML
```tsx
// Good
<button onClick={handleClick}>Click me</button>

// Bad
<div onClick={handleClick}>Click me</div>
```

### ARIA Attributes
```tsx
<button
  aria-label="Close dialog"
  aria-expanded={isOpen}
  onClick={handleClose}
>
  <CloseIcon aria-hidden="true" />
</button>
```

### Form input accessible name (when label omitted)
```tsx
// Good: aria-label fallback when label prop is optional
<Input variant="text" aria-label="Search" placeholder="Search..." />

// Good: require label when no aria-label
<Input variant="text" label="Search" required />
```

### Focus Management
```tsx
useEffect(() => {
  if (isOpen) {
    const firstFocusable = dialogRef.current?.querySelector('[tabindex="0"]');
    firstFocusable?.focus();
  } else {
    triggerRef.current?.focus();
  }
}, [isOpen]);
```

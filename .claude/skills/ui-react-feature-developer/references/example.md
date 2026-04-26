# UI React Feature Developer — Examples

Code examples referenced from [rules.md](rules.md).

---

## Lists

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

# Parallelization Guidelines

The PLAN phase determines parallelization strategy. Common patterns:

**Independent components**: Separate UI components with no shared state
```
Example: Header, Footer, Sidebar components
Strategy: Spawn 3 parallel sub-agents
```

**Independent features**: Different features that don't interact
```
Example: Login form + Dashboard layout
Strategy: Spawn 2 parallel sub-agents
```

**File-based separation**: Different files without dependencies
```
Example: styles.css + utils.js + component.tsx
Strategy: Spawn 3 parallel sub-agents if no dependencies
```

**Dependencies require sequential execution**:
```
Example: Base component must exist before variant component
Strategy: Spawn base component agent first, then variant agent
```

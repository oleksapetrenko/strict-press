# Performance Patterns

**ALWAYS** use `React.memo` for components that re-render frequently with complex rendering and stable props

**ALWAYS** use `useMemo` for complex calculations, array/object transformations, filtering/sorting operations

**ALWAYS** use `useCallback` for functions passed to memoized children, functions in dependency arrays, and event handlers in frequently re-rendering components

**NEVER** use `React.memo` for simple leaf components (e.g. a badge that just renders text)

**NEVER** use `useMemo` or `useCallback` for simple operations — the overhead exceeds the benefit

**ALWAYS** move constant objects/arrays outside the component or into `useMemo`

**ALWAYS** move stable handler functions into `useCallback` or outside the component

**NEVER** create objects/arrays inline in JSX props (creates a new reference every render)

**NEVER** create functions inline in JSX props passed to memoized children

**ALWAYS** use stable, unique identifiers as list keys — never array indices

**ALWAYS** extract list row components into separate memoized components when lists are long

**ALWAYS** use virtualization (`react-window`, `react-virtualized`) for lists with many items — propose installation before adding

**ALWAYS** use `React.lazy()` and `Suspense` for code-splitting heavy components

**ALWAYS** use dynamic imports for heavy dependencies

**ALWAYS** import only the named exports you need — never import an entire library

**NEVER** use array indices as keys

**NEVER** render unbounded lists without pagination or virtualization

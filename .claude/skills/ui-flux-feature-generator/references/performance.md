# Performance Patterns

**ALWAYS** use React.memo for components with 3+ props or that render list items

**ALWAYS** use useMemo for array transforms on 100+ items, filtering, or sorting

**ALWAYS** use useCallback for functions passed to memoized children or in dependency arrays

**ALWAYS** move objects and arrays to useMemo or constants

**ALWAYS** move functions to useCallback or outside the component

**NEVER** create objects or arrays in render

**NEVER** create functions in render

**NEVER** pass inline objects or arrays as props to memoized children

**ALWAYS** use stable, unique identifiers as list keys; NEVER use array indices

**ALWAYS** extract list items to separate memoized components

**ALWAYS** use virtualization for lists of 100+ items

**ALWAYS** use code splitting for route-level components and components whose bundle exceeds ~50KB

**ALWAYS** use a loading fallback (Suspense) with lazy-loaded components

**ALWAYS** use dynamic imports for libraries >50KB and route-level components

**ALWAYS** import only needed functions from libraries

**ALWAYS** use named imports; use default imports only when the library has no named exports

**NEVER** import entire libraries when only a function is needed

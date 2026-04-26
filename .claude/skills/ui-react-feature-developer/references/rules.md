# UI React Feature Developer — Rules

> **Rule priority**: **ALWAYS** / **NEVER** = mandatory, no exceptions. **PREFER** = default choice unless a clear, documented reason exists. **AVOID** = discouraged unless a clear, documented reason exists.

## Critical Rules (Absolute Prohibitions)

**ALWAYS** check if each component or its part already exists before implementing; reuse when suitable
**ALWAYS** follow existing project folder structure and package organization
**ALWAYS** keep code files under 150 lines — applies only to implementation files; excludes unit tests (.test, .spec), e2e tests, mocks, MSW handlers, Storybook stories (.stories)
**ALWAYS** use the package manager consistent with the project (npm, yarn, pnpm)
**ALWAYS** use one package per purpose
**ALWAYS** prefer native or lightweight alternatives when a package exceeds 50KB for a simple use case
**ALWAYS** use AskUserQuestion when asking the user for approval, clarification, or decisions (e.g., package installation) — never ask in plain text only
**ALWAYS** create a folder for feature-specific components when multiple components belong to a feature
**ALWAYS** create barrel exports (index.ts) for feature modules to provide clean import paths
**NEVER** create design system components — use ui-react-component-developer for that
**NEVER** create design tokens or variables in components — design tokens belong in project-assigned token files
**NEVER** hardcode styling values — use existing design tokens/variables for colors, spacing, typography, borders, shadows
**NEVER** change package.json without explicit user approval
**NEVER** change vite.config, tsconfig, or other configuration files
**NEVER** create README, examples, documentation, boilerplate, or demo files unless explicitly requested in the current task
**NEVER** install packages without explicit user approval
**NEVER** use deprecated or unmaintained packages
**NEVER** add heavy dependencies for simple tasks
**NEVER** use packages with known security vulnerabilities
**NEVER** modify existing shared or design-system components — create feature-specific wrappers if adaptation is needed
**NEVER** use Figma links directly in code — always download and save assets locally; image assets from Figma MCP API expire after 7 days

---

## React Patterns

**ALWAYS** keep one component per file; extract logic to hooks
**ALWAYS** extract data fetching, state updates, and side effects to custom hooks
**ALWAYS** use one effect per concern; NEVER mix multiple concerns in a single useEffect
**ALWAYS** include all dependencies in useEffect dependency arrays
**ALWAYS** use a cancellation pattern (cancelled flag or AbortController) for async operations in useEffect
**ALWAYS** include cleanup in useEffect return when subscribing (WebSocket, intervals)
**ALWAYS** limit JSX nesting to no more than 3 levels — extract to sub-components or use composition patterns when exceeded
**NEVER** put data fetching, state updates, or side effects in the component body

---

## TypeScript

**ALWAYS** use PascalCase for components and types (PageName, PageNameProps)
**ALWAYS** use camelCase for variables and functions (handleClick, isDisabled)
**ALWAYS** use UPPER_SNAKE_CASE for constants (MAX_ITEMS, DEFAULT_PAGE_SIZE)
**ALWAYS** use TypeScript interfaces for component props and API contracts
**ALWAYS** use is, has, should, disabled, or enabled prefix for boolean props
**ALWAYS** use on prefix for event handlers (onClick, onChange, onSubmit)
**ALWAYS** use separate props for each dimension (variant, size, intent)
**ALWAYS** provide default values for optional props
**ALWAYS** use explicit types; NEVER use any; use unknown with type guards when type is unknown
**ALWAYS** use as const for literal types in variants
**ALWAYS** use Omit or Pick when extending base HTML props
**ALWAYS** use exhaustive checks with never for union types
**ALWAYS** define shared types in types/ when used across features
**ALWAYS** add JSDoc comments for public API functions, hooks, and complex types
**PREFER** accepting base props (className, id, data-testid, style) for reusable components — add only what the component needs; not every component requires all four
**PREFER** discriminated unions for variant types when props differ by variant — simple string literal unions are sufficient when all variants share the same props
**PREFER** relying on TypeScript inference for return types — add explicit return types only when they improve clarity or enable better inference
**NEVER** use inline object types for function return values — use explicit interfaces when the type is reused or complex
**NEVER** use `as` casts or `!` not-null assertions when the compiler narrows the type via conditionals (typeof, instanceof, truthiness) — the variable is already narrowed in that branch. See [example.md](example.md#type-narrowing) for noncompliant and compliant examples.

**NOTE** React 19 no longer requires forwardRef; displayName is optional when using ref forwarding

---

## Styling

**ALWAYS** follow the project's existing styling approach
**ALWAYS** use existing design tokens according to the project's styling system
**ALWAYS** implement reduced motion support (prefers-reduced-motion or motion-reduce:)
**NEVER** mix different styling systems
**NEVER** create component-level tokens — use the project's design token system
**NEVER** use inline style objects with hardcoded numeric px or hex colors — use design tokens

### Tailwind CSS

**ALWAYS** use Tailwind utility classes as design tokens when using Tailwind
**ALWAYS** use dark: variant when the project implements dark mode
**ALWAYS** use responsive prefixes (sm:, md:, lg:, xl:, 2xl:) for Tailwind responsive design
**ALWAYS** use motion-reduce: variant for reduced motion support
**NEVER** use Tailwind arbitrary values when an equivalent theme token exists

### CSS Modules / Plain CSS

**ALWAYS** use var(--token-name) for CSS Modules and plain CSS
**ALWAYS** use .module.css for CSS Modules
**ALWAYS** use theme-aware variables for CSS Custom Properties
**ALWAYS** use the project's breakpoint mixins/variables for CSS responsive design
**ALWAYS** use @media (prefers-reduced-motion: reduce) for reduced motion support

### CSS-in-JS (styled-components, emotion)

**ALWAYS** use theme tokens for styled-components, emotion, and CSS-in-JS
**ALWAYS** use component-scoped styles for CSS-in-JS
**ALWAYS** use the theme object from the provider for CSS-in-JS
**ALWAYS** use theme breakpoints for CSS-in-JS responsive design
**ALWAYS** use media query in styled components for reduced motion support

### BEM / SCSS

**ALWAYS** use SCSS variables for BEM/SCSS projects
**ALWAYS** use BEM naming convention for BEM projects
**ALWAYS** use @media (prefers-reduced-motion: reduce) for reduced motion support in SCSS

---

## Accessibility

**ALWAYS** use semantic HTML (button, nav, form, proper heading hierarchy); NEVER use div with onClick for buttons
**ALWAYS** use aria-label for icon-only buttons
**ALWAYS** use aria-labelledby or aria-describedby for form inputs
**ALWAYS** use aria-expanded for collapsible components
**ALWAYS** use aria-hidden for decorative elements
**ALWAYS** use aria-live for dynamic content updates
**ALWAYS** use aria-invalid for form validation errors
**ALWAYS** use aria-required for required form fields
**ALWAYS** use role when semantic HTML is insufficient
**ALWAYS** use role="alert" and aria-live for error messages
**ALWAYS** ensure tab order follows logical flow
**ALWAYS** ensure Escape key closes modals and dialogs
**ALWAYS** ensure Arrow keys work for lists and menus
**ALWAYS** ensure Enter and Space activate interactive elements
**ALWAYS** ensure Home and End work for list navigation
**ALWAYS** maintain logical focus order
**ALWAYS** use visible focus indicators (minimum 2px outline) for interactive elements
**ALWAYS** trap focus within modals when open
**ALWAYS** return focus to the trigger element when modal closes or async action completes
**ALWAYS** ensure color contrast of 4.5:1 for normal text (WCAG AA)
**ALWAYS** ensure color contrast of 3:1 for large text — 18pt+ or 14pt+ bold (WCAG AA)
**ALWAYS** ensure color contrast of 3:1 for UI components and graphical objects
**NEVER** use color alone to convey information
**NEVER** allow focus to escape modals when open
**NEVER** create keyboard traps that prevent users from navigating away

---

## Testing

**Scope**: Unit tests should be focused and concise. Test only critical logical elements — behavior that affects correctness, accessibility, or user-facing outcomes. Do NOT test everything that can be tested; avoid trivial assertions (e.g., every prop, every class name, every DOM structure). Prefer fewer, focused tests over exhaustive coverage.

**ALWAYS** write tests for new components when jest, vitest, or @testing-library/react is in package.json
**ALWAYS** use getByRole and getByLabelText with ARIA attributes
**ALWAYS** use React Testing Library queries in order: getByRole, getByLabelText, getByPlaceholderText, getByText, getByDisplayValue; use getByTestId only when no other query works
**ALWAYS** test click events, not state changes
**ALWAYS** test form submissions, not function calls
**ALWAYS** test keyboard events, not focus state
**ALWAYS** test compound component APIs as a unit
**ALWAYS** test render props and children-as-function patterns
**ALWAYS** test accessibility (keyboard navigation, focus, screen reader announcements)
**ALWAYS** test edge cases (empty, null, undefined, loading, error)
**NEVER** test component state directly
**NEVER** test private methods or utilities
**NEVER** test trivial or non-critical behavior (e.g., every prop passthrough, every CSS class, every DOM node) — focus on logic that matters

---

## API Integration

**ALWAYS** integrate strictly per API specification
**ALWAYS** implement API request execution via a dedicated API Client class
**ALWAYS** use a centralized API layer; NEVER call fetch directly in components or hooks
**ALWAYS** use the project's standard HTTP approach instead of introducing alternatives
**ALWAYS** use the project's approved data-fetching strategy for server state
**ALWAYS** use strongly typed API clients and hooks
**ALWAYS** expose API client methods with explicit inputs, outputs, and consistent error handling
**ALWAYS** keep API client code outside UI components and pages
**ALWAYS** keep API calls behind hooks, queries, or mutations that encapsulate request wiring and caching
**ALWAYS** handle API errors (404, 401, 400, 500)
**ALWAYS** use AbortController for request cancellation on unmount
**ALWAYS** map API error codes to user-facing messages
**ALWAYS** use typed API responses; NEVER use untyped response.json()
**NEVER** add a networking library that is not already used in the project
**NEVER** perform server-state fetching or mutations outside the project's approved data layer
**NEVER** swallow API errors without handling them
**NEVER** skip request cancellation for async fetch in useEffect

---

w## MSW (Mock Service Worker)

**ALWAYS** order MSW handlers so strict (exact-path) endpoints come before parameterized ones — MSW matches the first handler that fits; a broad pattern like `/users/:id` would otherwise intercept `/users/edit` or `/users/create`.

**ALWAYS** register handlers in this order:
1. Strict endpoints (exact paths): `/users/edit`, `/users/create`
2. Parameterized endpoints: `/users/:id`
3. Base/collection endpoints: `/users/`, `/users`

**Example order**:
```
/users/edit   → strict
/users/create → strict
/users/:id    → param
/users/       → base
```

**NEVER** place parameterized handlers (`:id`, `:slug`, etc.) before strict paths that share the same base — otherwise `/users/edit` may be matched by `/users/:id` with `id = "edit"`.

---

## Error Handling

**ALWAYS** validate required fields, format, and constraints for form inputs
**ALWAYS** display validation errors inline below the invalid field
**ALWAYS** disable the submit button when validation errors exist
**ALWAYS** display user-facing error messages for caught errors
**ALWAYS** avoid exposing technical error details to users
**ALWAYS** log errors for debugging (console.error or error tracking)
**ALWAYS** display fallback UI instead of crashing when errors occur
**ALWAYS** provide a dismiss mechanism for user-facing error messages
**ALWAYS** use Error Boundaries at route boundaries for unhandled render errors
**ALWAYS** display fallback UI in Error Boundary catch blocks
**ALWAYS** validate component props and handle invalid values gracefully
**ALWAYS** handle boundary conditions (min/max, empty, null, undefined)
**ALWAYS** clear errors when the user corrects invalid input
**ALWAYS** use try/catch for async/await operations
**ALWAYS** handle promise rejections
**ALWAYS** show loading state during async operations
**ALWAYS** disable submit or action button during in-flight requests
**NEVER** use Error Boundaries for event handlers or async code
**NEVER** swallow or silently fail errors — always log and handle
**NEVER** expose technical error stack traces to users

---

## Performance

> **React 19+ / React Compiler**: When using React Compiler, many memoization rules below are relaxed — the compiler auto-memoizes components, callbacks, and values. Apply these rules when **not** using React Compiler.

### Memoization (when not using React Compiler)

**ALWAYS** use React.memo only when profiling shows unnecessary re-renders — avoid premature memoization; "3+ props" alone is not a signal
**ALWAYS** use useMemo for array transforms on 100+ items, filtering, or sorting
**ALWAYS** use useCallback for functions passed to memoized children or in dependency arrays
**PREFER** moving objects and arrays to useMemo or constants when passed to memoized children — React Compiler auto-memoizes when enabled
**PREFER** moving functions to useCallback or outside the component when passed to memoized children — React Compiler auto-memoizes when enabled
**AVOID** creating objects or arrays in render when passing to memoized children — React Compiler handles this when enabled
**AVOID** creating functions in render when passing to memoized children — React Compiler handles this when enabled
**NEVER** pass inline objects or arrays as props to memoized children (when not using React Compiler)

### Lists and Code Splitting

**ALWAYS** use stable, unique identifiers as list keys — array index is not stable and causes unnecessary re-renders and state bugs when items change; use an explicit identifier, concatenate properties (hash if needed), or create a dedicated unique ID. See [example.md](example.md#list-keys) for noncompliant and compliant examples.
**ALWAYS** extract list items to separate memoized components when items are complex
**ALWAYS** use virtualization for lists of 100+ items
**ALWAYS** use code splitting for route-level components and components whose bundle exceeds ~50KB
**ALWAYS** use a loading fallback (Suspense) with lazy-loaded components
**ALWAYS** use dynamic imports for libraries >50KB and route-level components
**ALWAYS** import only needed functions from libraries
**ALWAYS** use named imports; use default imports only when the library has no named exports
**NEVER** use array index as React key — index is not a stable identifier and causes unnecessary re-renders and hard-to-diagnose state bugs when items mutate
**NEVER** import entire libraries when only a function is needed

---

## Code Quality

**NEVER** use nested ternary operators in JavaScript/TypeScript code — err on the side of clarity; use if/else or separate statements instead. Exception: This rule does not apply within JSX expressions (conditional rendering, conditional attributes). See [example.md](example.md#nested-ternary) for noncompliant and compliant examples.
**NEVER** nest template literals — move nested templates into a separate statement for readability and maintainability. See [example.md](example.md#nested-template-literals) for noncompliant and compliant examples.
**ALWAYS** keep function Cognitive Complexity at or below 15 (SonarQube S3776) — extract logic into separate functions, use early returns, reduce nesting, and simplify conditionals when complexity exceeds the limit. See [example.md](example.md#cognitive-complexity) for guidance.
**ALWAYS** extract nested logic into separate functions when nesting exceeds 3 levels
**ALWAYS** use early returns to reduce nesting
**ALWAYS** extract repeated logic into shared utilities
**ALWAYS** keep functions under 50 lines — applies only in implementation files (excludes tests, mocks, MSW, stories)
**ALWAYS** use environment variables for credentials
**ALWAYS** sanitize user input before rendering
**NEVER** hardcode credentials or API keys
**NEVER** use dangerouslySetInnerHTML with unsanitized data

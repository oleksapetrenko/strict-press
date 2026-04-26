# UI React Component Developer — Rules

## Critical Rules (Absolute Prohibitions)

**ALWAYS** implement Storybook stories IF @storybook package is installed AND Storybook is configured in the project
**ALWAYS** place all icons in the `/icons/*` folder — icons should never be placed within component folders (e.g., NOT `components/Table/AlertIcon.tsx`, use `components/icons/AlertIcon.tsx` instead)
**ALWAYS** create barrel exports (index.ts)
**ALWAYS** strictly follow existing project folder structure and package organization
**ALWAYS** create folder for components
**ALWAYS** keep code files under 150 lines — applies only to implementation files; excludes unit tests (.test, .spec), e2e tests, mocks, MSW handlers, Storybook stories (.stories)
**ALWAYS** propose package installation for components that could potentially become complex (e.g., tables, data displays, forms, interactive components), even if the current implementation is simple. Build simple components (buttons, inputs, cards, badges) from scratch
**ALWAYS** use AskUserQuestion when asking the user for approval, clarification, or decisions (e.g., package installation) — never ask in plain text only
**NEVER** implement demo pages (DO NOT modify App.tsx, Home.tsx, or any existing pages)
**NEVER** implement routes or routing configuration
**NEVER** change index.html (DO NOT add fonts, scripts, or meta tags)
**NEVER** change Package.json (DO NOT install packages without explicit approval)
**NEVER** change configuration files (vite.config, tsconfig, etc.)
**NEVER** create project infrastructure beyond the component
**NEVER** create design tokens in components — use existing design tokens from project-assigned token files
**NEVER** create redundant files without a specific user request (e.g., README, examples, etc.)
**NEVER** place unrelated components in a folder — components in a folder MUST be semantically related to the folder name. Sub-components that belong to the parent are allowed
**NEVER** place components with different prefixes in the same folder — components in one folder MUST share the same file name prefix
**NEVER** implement utility components (loaders, spinners, icons, badges, tooltips, etc.) inline within another component — create or reuse them as separate components
**NEVER** modify existing components

---

## Component Patterns

**ALWAYS** follow single responsibility — one component per file, one hook per file, one utility per file
**ALWAYS** limit JSX nesting to no more than 3 levels — extract to sub-components or use composition patterns when exceeded
**ALWAYS** use stable, unique identifiers as list keys — never use array index; use an explicit identifier, concatenate properties (hash if needed), or create a dedicated unique ID. See [example.md](example.md#list-keys) for noncompliant and compliant examples.
**ALWAYS** use compound component pattern for multi-part components
**ALWAYS** use generic semantic names (variant, size) that work across components
**ALWAYS** use generic semantic variants like danger, warning, neutral, success, info instead of specific business-domain values
**ALWAYS** use Figma design as the source of truth if provided
**ALWAYS** design components as reusable and generic — use neutral/generic values instead of specific ones
**ALWAYS** extract generic patterns from Figma designs, not specific content or labels
**ALWAYS** keep props types with their related component; move unrelated or shared types to a separate .types.ts file
**NEVER** create constants with domain-specific content — use generic variants instead
**NEVER** use array index as React key — index is not a stable identifier and causes unnecessary re-renders and hard-to-diagnose state bugs when items mutate
**NEVER** use Figma links directly in code — always save assets locally. Image assets from Figma MCP API are stored on a remote server for 7 days and expire, so they must be downloaded and saved to the project's assets directory before use

---

## TypeScript

**ALWAYS** use PascalCase for components and types (Button, ButtonProps)
**ALWAYS** use camelCase for variables and functions (handleClick, isDisabled)
**ALWAYS** use UPPER_SNAKE_CASE for constants (MAX_WIDTH, DEFAULT_DELAY)
**ALWAYS** use TypeScript interfaces for component props
**ALWAYS** use is, has, should, or disabled/enabled prefixes for boolean props (isDisabled, isLoading, hasError)
**ALWAYS** use on prefix for event handlers (onClick, onChange, onSubmit)
**ALWAYS** use simple semantic names for variants (variant, size, intent) — use separate props for each dimension, not a single combined prop
**ALWAYS** provide default values for optional props
**ALWAYS** use explicit types
**ALWAYS** use as const for literal types in variants
**ALWAYS** use generic types for reusable components
**ALWAYS** use Omit or Pick for extending base HTML props
**PREFER** accepting base props (className, id, data-testid, style) for reusable components — add only what the component needs; not every component requires all four
**PREFER** discriminated unions when variant props differ — simple string literal unions are sufficient when all variants share the same props
**PREFER** relying on TypeScript inference for return types — add explicit return types only when they improve clarity or enable better inference
**NEVER** use any type
**NEVER** use `as` casts or `!` not-null assertions when the compiler narrows the type via conditionals (typeof, instanceof, truthiness) — the variable is already narrowed in that branch. See [example.md](example.md#type-narrowing) for noncompliant and compliant examples.

**NOTE** React 19 no longer requires forwardRef; displayName is optional when using ref forwarding

---

## Styling

**ALWAYS** detect the project's styling approach before implementing styles — check package.json, config files (tailwind.config, PROJECT_SPEC.MD), and existing components. Then apply only the relevant subsection below.
**ALWAYS** follow the project's existing styling approach
**ALWAYS** use existing design tokens according to the project's styling system
**NEVER** mix different styling systems
**NEVER** hardcode visual values (16px, #0066cc, etc.) — use design tokens or theme utilities
**NEVER** use inline style objects with numeric px or hex colors in components and stories
**NEVER** create component-level tokens — use the project's design token system

### Tailwind CSS

**ALWAYS** use utility classes as design tokens (bg-primary-500, text-sm, p-4) — Tailwind utilities ARE valid design tokens
**ALWAYS** use arbitrary values [value] only when design token doesn't exist in the theme
**ALWAYS** use dark: variant for dark mode, responsive prefixes (sm:, md:, lg:, xl:, 2xl:) for responsive design
**ALWAYS** use motion-reduce: variant for reduced motion support
**NEVER** use arbitrary values [80px] when a theme-based class (w-80, h-60) exists — add reused arbitrary values to tailwind.config theme

### CSS Modules / Plain CSS

**ALWAYS** use .module.css files for CSS Modules
**ALWAYS** use var(--token-name) for design token values
**ALWAYS** use theme-aware CSS Custom Properties
**ALWAYS** use project's breakpoint mixins/variables for responsive design
**ALWAYS** use @media (prefers-reduced-motion: reduce) for reduced motion support

### CSS-in-JS (styled-components, emotion)

**ALWAYS** use component-scoped styles
**ALWAYS** use theme tokens from the theme provider
**ALWAYS** use theme breakpoints for responsive design
**ALWAYS** use media query in styled components for reduced motion support

### BEM / SCSS

**ALWAYS** use BEM naming convention
**ALWAYS** use SCSS variables for design tokens

---

## Accessibility

**ALWAYS** ensure WCAG 2.x compliance with proper ARIA attributes, keyboard navigation, focus management, color contrast, and reduced motion support
**ALWAYS** use aria-label for icon-only buttons
**ALWAYS** provide an accessible name for form inputs: use aria-labelledby or aria-describedby when a visible label exists; when label is omitted, provide aria-label or require the label prop so the input always has an accessible name
**ALWAYS** use aria-expanded for collapsible components
**ALWAYS** use aria-hidden for decorative elements
**ALWAYS** use aria-live for dynamic content updates
**ALWAYS** use aria-invalid for form validation errors
**ALWAYS** use aria-required for required form fields
**ALWAYS** use role attribute when semantic HTML is insufficient
**ALWAYS** use semantic HTML elements (button, nav, form, proper heading hierarchy) — never use div with onClick for buttons
**ALWAYS** ensure tab order follows logical flow
**ALWAYS** ensure Escape key closes modals/dialogs
**ALWAYS** ensure Arrow keys work for lists/menus
**ALWAYS** ensure Enter/Space keys activate interactive elements
**ALWAYS** ensure Home/End keys work for list navigation
**ALWAYS** maintain logical focus order
**ALWAYS** provide visible focus indicators
**ALWAYS** trap focus within modal when open
**ALWAYS** return focus to trigger element when modal closes
**ALWAYS** handle focus restoration after async operations
**ALWAYS** return focus after data loading
**ALWAYS** maintain focus context during transitions
**ALWAYS** ensure color contrast of 4.5:1 for normal text
**ALWAYS** ensure color contrast of 3:1 for large text (18pt+ or 14pt+ bold)
**ALWAYS** ensure color contrast of 3:1 for UI components and graphical objects
**NEVER** use color alone to convey information
**NEVER** create keyboard traps that prevent users from navigating away

---

## Code Quality

**NEVER** use nested ternary operators in JavaScript/TypeScript code — err on the side of clarity; use if/else or separate statements instead. Exception: This rule does not apply within JSX expressions (conditional rendering, conditional attributes). See [example.md](example.md#nested-ternary) for noncompliant and compliant examples.
**NEVER** nest template literals — move nested templates into a separate statement for readability and maintainability. See [example.md](example.md#nested-template-literals) for noncompliant and compliant examples.
**ALWAYS** keep function Cognitive Complexity at or below 15 (SonarQube S3776) — extract logic into separate functions, use early returns, reduce nesting, and simplify conditionals when complexity exceeds the limit. See [example.md](example.md#cognitive-complexity) for guidance.

---

## Testing

**Scope**: Unit tests MUST be short and clear. Test only critical logical elements — behavior that affects correctness, accessibility, or user-facing outcomes. Do NOT test everything that can be tested; avoid trivial assertions (e.g., every prop, every class name, every DOM structure). Prefer fewer, focused tests over exhaustive coverage.

**ALWAYS** write tests IF testing package is installed AND configured in project (check package.json for jest, vitest, @testing-library/react, etc.)
**ALWAYS** use ARIA attributes with getByRole and getByLabelText
**ALWAYS** test click events, not state changes
**ALWAYS** test form submissions, not function calls
**ALWAYS** test keyboard events, not focus state
**ALWAYS** test compound components together
**ALWAYS** test render props patterns
**ALWAYS** test children as function patterns
**NEVER** test component state directly
**NEVER** test private methods or utilities
**NEVER** test trivial or non-critical behavior (e.g., every prop passthrough, every CSS class, every DOM node) — focus on logic that matters


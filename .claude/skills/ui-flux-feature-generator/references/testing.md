# Testing Patterns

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

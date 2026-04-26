# Error Handling Patterns

**ALWAYS** display user-friendly error messages — hide technical details from the UI

**ALWAYS** log errors for debugging (`console.error` or error tracking service)

**ALWAYS** display fallback UI instead of crashing when errors occur

**ALWAYS** allow users to dismiss errors when appropriate

**ALWAYS** use Error Boundaries for component-level render errors

**ALWAYS** use TypeScript types for compile-time prop validation

**ALWAYS** validate component props and handle invalid/null/undefined values gracefully

**ALWAYS** handle boundary conditions — empty arrays, null data, min/max values

**ALWAYS** display validation errors clearly for user input

**ALWAYS** clear errors when the user corrects input

**ALWAYS** use `try/catch` for async operations inside components

**ALWAYS** handle promise rejections

**ALWAYS** show a loading indicator during async operations

**ALWAYS** prevent multiple simultaneous requests (disable the button, show loading state)

**NEVER** use Error Boundaries for event handlers or async code — they only catch render errors

**NEVER** silently fail — always log errors for debugging

**NEVER** swallow errors without handling them

**NEVER** expose technical stack traces in the UI

# Error Handling Patterns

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

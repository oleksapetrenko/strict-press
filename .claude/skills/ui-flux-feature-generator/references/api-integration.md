# API Integration

**ALWAYS** integrate strictly per API specification

**ALWAYS** implement API request execution via a dedicated API Client class

**ALWAYS** use a centralized API layer; NEVER call fetch directly in components or hooks

**ALWAYS** use the project's standard HTTP approach instead of introducing alternatives

**NEVER** add a networking library that is not already used in the project

**ALWAYS** use the project's approved data-fetching strategy for server state

**NEVER** perform server-state fetching or mutations outside the project's approved data layer

**ALWAYS** use strongly typed API clients and hooks

**ALWAYS** expose API client methods with explicit inputs, outputs, and consistent error handling

**ALWAYS** keep API client code outside UI components and pages

**ALWAYS** keep API calls behind hooks, queries, or mutations that encapsulate request wiring and caching

**ALWAYS** handle API errors (404, 401, 400, 500)

**ALWAYS** use AbortController for request cancellation on unmount

**ALWAYS** map API error codes to user-facing messages

**ALWAYS** use typed API responses; NEVER use untyped response.json()

**NEVER** swallow API errors without handling them

**NEVER** skip request cancellation for async fetch in useEffect

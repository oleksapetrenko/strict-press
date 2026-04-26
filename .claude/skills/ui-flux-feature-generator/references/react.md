# React Patterns

**ALWAYS** keep one component per file; extract logic to hooks

**ALWAYS** extract data fetching, state updates, and side effects to custom hooks

**ALWAYS** use one effect per concern; NEVER mix multiple concerns in a single useEffect

**ALWAYS** include all dependencies in useEffect dependency arrays

**ALWAYS** use a cancellation pattern (cancelled flag or AbortController) for async operations in useEffect

**ALWAYS** include cleanup in useEffect return when subscribing (WebSocket, intervals)

**NEVER** put data fetching, state updates, or side effects in the component body

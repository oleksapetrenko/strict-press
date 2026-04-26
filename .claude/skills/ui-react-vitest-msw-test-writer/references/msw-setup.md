# MSW Setup Reference

Infrastructure setup for testing with MSW v2. Self-contained guide.

## Required Files

### 1. Test Setup (`src/test/setup.ts`)

Global test setup that initializes jest-dom matchers and MSW server lifecycle.

```typescript
import "@testing-library/jest-dom/vitest";
import { beforeAll, afterEach, afterAll } from "vitest";
import { server } from "./msw/server";

// Start MSW server before all tests
beforeAll(() => {
  server.listen({
    onUnhandledRequest: "error",  // Fail tests on unhandled requests
  });
});

// Reset handlers after each test to remove per-test overrides
afterEach(() => {
  server.resetHandlers();
});

// Stop server after all tests
afterAll(() => {
  server.close();
});
```

### 2. MSW Server (`src/test/msw/server.ts`)

Creates the MSW server instance with all handlers.

```typescript
import { setupServer } from "msw/node";
import { handlers } from "./handlers";

export const server = setupServer(...handlers);
```

### 3. Handler Index (`src/test/msw/handlers/index.ts`)

Aggregates all domain handlers and re-exports fixtures.

```typescript
import { itemHandlers } from "./item-handlers";
// Import other domain handlers as they're added

export const handlers = [
  ...itemHandlers,
  // ...other handlers
];

// Re-export fixtures for use in tests
export {
  mockItem,
  mockItemSearchResponse,
} from "./item-handlers";
```

### 4. Domain Handlers (`src/test/msw/handlers/[domain]-handlers.ts`)

Handler file for a specific domain with fixtures and HTTP handlers.

```typescript
/**
 * MSW handlers for Item API endpoints.
 */
import { http, HttpResponse } from "msw";
import type { ItemSearchResponse, ItemDTO } from "../../../api/services/types";

// -- Fixture data ----------------------------------------------------------

export const mockItem: ItemDTO = {
  id: "item-001",
  name: "Example Item",
  status: "ACTIVE",
  createdAt: "2025-01-15T10:00:00Z",
  // ... other required fields
};

export const mockItemSecondary: ItemDTO = {
  id: "item-002",
  name: "Another Item",
  status: "ACTIVE",
  createdAt: "2025-02-20T14:30:00Z",
  // ... other required fields
};

export const mockItemSearchResponse: ItemSearchResponse = {
  data: [mockItem, mockItemSecondary],
  pagination: { size: 2, hasMore: false },
};

// -- Handlers --------------------------------------------------------------

export const itemHandlers = [
  http.post("*/api/v1/items/search", () => {
    return HttpResponse.json(mockItemSearchResponse);
  }),

  http.get("*/api/v1/items/:id", ({ params }) => {
    const { id } = params;
    if (id === "item-001") return HttpResponse.json(mockItem);
    if (id === "item-002") return HttpResponse.json(mockItemSecondary);
    return HttpResponse.json(
      { message: "Item not found" },
      { status: 404 }
    );
  }),
];
```

## Adding Handlers for a New Domain

### Step 1: Create handler file

Create `src/test/msw/handlers/<domain>-handlers.ts`:

```typescript
import { http, HttpResponse } from "msw";
import type { YourResponseType } from "../../../api/services/types";

// Fixture data
export const mockEntity: YourDTOType = {
  id: "entity-001",
  name: "Example Entity",
  // ... fields matching the DTO
};

export const mockSearchResponse: YourResponseType = {
  data: [mockEntity],
  pagination: { size: 1, hasMore: false },
};

// Handlers
export const domainHandlers = [
  http.post("*/api/v1/your-endpoint/search", () => {
    return HttpResponse.json(mockSearchResponse);
  }),

  http.get("*/api/v1/your-endpoint/:id", ({ params }) => {
    return HttpResponse.json(mockEntity);
  }),
];
```

### Step 2: Register in index

Edit `src/test/msw/handlers/index.ts`:

```typescript
import { itemHandlers } from "./item-handlers";
import { domainHandlers } from "./domain-handlers";  // <-- add

export const handlers = [
  ...itemHandlers,
  ...domainHandlers,  // <-- add
];

// Re-export fixtures
export { mockItem, ... } from "./item-handlers";
export { mockEntity, ... } from "./domain-handlers";  // <-- add
```

## Handler URL Patterns

**ALWAYS** use `*` prefix to match any host/port (important for tests):

```typescript
// Matches: http://localhost:5174/api/v1/items/search
// Matches: http://localhost:8081/api/v1/items/search
// Matches: http://test-domain.com/api/v1/items/search
http.post("*/api/v1/items/search", () => { ... })
```

## MSW Response Helpers

```typescript
import { http, HttpResponse } from "msw";
import { delay } from "msw";

// Success response with JSON body
HttpResponse.json({ data: [...] })

// Error response with status code
HttpResponse.json({ message: "Not found" }, { status: 404 })

// Network error (simulates connection failure)
HttpResponse.error()

// Empty 204 response
new HttpResponse(null, { status: 204 })

// Delayed response (simulates slow network)
http.post("*/api/v1/items/search", async () => {
  await delay(1000);
  return HttpResponse.json(mockResponse);
})
```

## Unhandled Request Policy

**CRITICAL**: The server is configured with `onUnhandledRequest: "error"` in `setup.ts`:

- **NEVER** make a test that calls a `fetch()` call to a URL with no matching handler, **the test will fail**
- This catches accidental API calls and ensures every endpoint is explicitly mocked
- **ALWAYS** add a handler when you add a new API endpoint. You MUST add a handler for it

This strict policy helps catch:
- Missing handlers for new endpoints
- Typos in URLs
- Unexpected API calls

## Vitest Configuration

Ensure `vitest.config.ts` references the setup file:

```typescript
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],  // <-- Important
  },
});
```

## Fixture Data Rules

**CRITICAL** - Follow these fixture rules:
- **ALWAYS** use valid UUIDs for IDs
- **ALWAYS** use realistic names, dates, and values
- **ALWAYS** maintain referential integrity (foreign keys match)
- **ALWAYS** include all required fields per the DTO/type definition
- **ALWAYS** keep fixtures in handler files (co-located)
- **ALWAYS** export fixtures for reuse in tests
- **ALWAYS** re-export from `handlers/index.ts` for single import point

**Example:**
```typescript
// In test file
import { mockItem } from "../../../test/msw/handlers/index";

// Use in test
expect(result.data[0]).toEqual(mockItem);
```

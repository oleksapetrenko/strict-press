# MSW Test Patterns Reference

## Pattern 1: API Service Tests (Pure Functions)

For testing service functions that wrap `fetch()` calls.

```typescript
import { describe, it, expect } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../../../test/msw/server";
import { searchItems } from "./items";
import { mockItemSearchResponse } from "../../../test/msw/handlers/index";

describe("searchItems", () => {
  // Default handler returns mockItemSearchResponse automatically

  it("returns success with item data", async () => {
    const result = await searchItems("test");
    expect(result.success).toBe(true);
    expect(result.data!.data).toHaveLength(2);
  });

  it("returns failure on 400 error", async () => {
    // Override the default handler for this test only
    server.use(
      http.post("*/api/v1/items/search", () => {
        return HttpResponse.json(
          { message: "Invalid query" },
          { status: 400, statusText: "Bad Request" }
        );
      })
    );

    const result = await searchItems("x");
    expect(result.success).toBe(false);
    expect(result.error!.status).toBe(400);
  });

  it("returns failure on network error", async () => {
    server.use(
      http.post("*/api/v1/items/search", () => {
        return HttpResponse.error();  // Simulates network failure
      })
    );

    const result = await searchItems("test");
    expect(result.success).toBe(false);
  });
});
```

**CRITICAL** - Key Points:
- Default handlers are active for all tests
- **ALWAYS** use `server.use(...)` to override for specific test
- Override is automatically reset after each test by `afterEach(() => server.resetHandlers())`
- **ALWAYS** test success path, 400/404/500 errors, and network failures

## Pattern 2: React Hook Tests (renderHook)

For testing custom hooks that call API services internally.

```typescript
import { describe, it, expect } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { server } from "../../../test/msw/server";
import { useItemSearch } from "./useItemSearch";

describe("useItemSearch", () => {
  it("fetches and maps items", async () => {
    const { result } = renderHook(() => useItemSearch());

    // Trigger a search
    act(() => {
      result.current.actions.setQuery("test");
    });

    // Wait for debounce + API + state update (use real timers!)
    await waitFor(
      () => {
        expect(result.current.state.isLoading).toBe(false);
        expect(result.current.state.debouncedQuery).toBe("test");
      },
      { timeout: 2000 }
    );

    expect(result.current.state.items.length).toBe(2);
  });

  it("handles error responses", async () => {
    server.use(
      http.post("*/api/v1/items/search", () => {
        return HttpResponse.json(
          { message: "Server error" },
          { status: 500 }
        );
      })
    );

    const { result } = renderHook(() => useItemSearch());

    act(() => {
      result.current.actions.setQuery("test");
    });

    await waitFor(
      () => {
        expect(result.current.state.isLoading).toBe(false);
      },
      { timeout: 2000 }
    );

    expect(result.current.state.error).toBeTruthy();
  });

  it("debounces search input", async () => {
    const { result } = renderHook(() => useItemSearch());

    // Rapidly change query
    act(() => {
      result.current.actions.setQuery("t");
    });
    act(() => {
      result.current.actions.setQuery("te");
    });
    act(() => {
      result.current.actions.setQuery("tes");
    });

    // Only final query should trigger API call
    await waitFor(
      () => {
        expect(result.current.state.debouncedQuery).toBe("tes");
      },
      { timeout: 2000 }
    );
  });
});
```

**CRITICAL** - Key Points:
- **ALWAYS** use `renderHook()` from @testing-library/react
- **ALWAYS** use `act()` to trigger state changes
- **CRITICAL**: **NEVER** use fake timers with `waitFor()` - **ALWAYS** use real timers
- **ALWAYS** wait for loading state to resolve
- **ALWAYS** test debounce behavior if applicable
- **ALWAYS** set timeout to 2000ms for debounced operations

## Pattern 3: Component Tests (with Mocked Children)

For testing components that compose web components (which don't render in jsdom).

```typescript
import { describe, it, expect, vi } from "vitest";
import { render, screen, act, waitFor } from "@testing-library/react";
import { MyComponent } from "./MyComponent";

// Mock child components that use web components
vi.mock("./components/ChildComponent", () => ({
  ChildComponent: ({ label, onAction, disabled }: {
    label?: string;
    onAction?: () => void;
    disabled?: boolean;
  }) => (
    <div data-testid="mock-child" data-disabled={disabled}>
      <span>{label}</span>
      <button onClick={onAction}>Action</button>
    </div>
  ),
}));

describe("MyComponent", () => {
  it("renders the child with correct props", () => {
    render(<MyComponent label="Test" />);
    expect(screen.getByText("Test")).toBeInTheDocument();
  });

  it("disables child when condition is met", () => {
    render(<MyComponent disabled />);
    expect(screen.getByTestId("mock-child")).toHaveAttribute("data-disabled", "true");
  });

  it("triggers callback on action", async () => {
    const handleAction = vi.fn();
    render(<MyComponent onAction={handleAction} />);

    const button = screen.getByText("Action");
    act(() => {
      button.click();
    });

    expect(handleAction).toHaveBeenCalledTimes(1);
  });

  it("fetches data on mount", async () => {
    render(<MyComponent />);

    await waitFor(() => {
      expect(screen.getByTestId("data-container")).toBeInTheDocument();
    });

    expect(screen.getByText("Expected Data")).toBeInTheDocument();
  });
});
```

**CRITICAL** - Key Points:
- **ALWAYS** mock web components using `vi.mock()`
- **ALWAYS** return simplified React elements with testable attributes (`data-testid`, `data-*`)
- **ALWAYS** preserve prop signatures in mocks
- Use `screen.getByTestId()`, `screen.getByText()`, etc.
- **ALWAYS** use `act()` for user interactions
- **ALWAYS** use `waitFor()` for async operations

## Pattern 4: Capturing Request Bodies

To verify that the correct data is sent to the backend.

```typescript
it("sends correct statuses in the request body", async () => {
  let capturedBody: Record<string, unknown> | undefined;

  server.use(
    http.post("*/api/v1/items/search", async ({ request }) => {
      capturedBody = (await request.json()) as Record<string, unknown>;
      return HttpResponse.json(mockItemSearchResponse);
    })
  );

  await searchItems("test", 10, ["ACTIVE", "INACTIVE"]);

  expect(capturedBody).toEqual({
    query: "test",
    limit: 10,
    statuses: ["ACTIVE", "INACTIVE"],
  });
});
```

**CRITICAL** - Key Points:
- **ALWAYS** declare variable outside handler scope
- **ALWAYS** use `async ({ request })` to access request
- **ALWAYS** use `await request.json()` to parse body
- **ALWAYS** return valid response after capture
- **ALWAYS** assert on captured body after async call completes

## Test Structure Guidelines

### Test Organization
```typescript
describe("ComponentOrFunction", () => {
  // Happy path tests first
  it("does the main thing correctly", async () => {
    // ...
  });

  // Error cases
  it("handles 400 errors", async () => {
    // ...
  });

  it("handles 500 errors", async () => {
    // ...
  });

  it("handles network errors", async () => {
    // ...
  });

  // Edge cases
  it("handles empty results", async () => {
    // ...
  });

  it("handles large datasets", async () => {
    // ...
  });
});
```

### Assertions
- Use specific matchers: `toHaveLength()`, `toBe()`, `toEqual()`, `toBeTruthy()`
- Use `toBeInTheDocument()` for rendered elements (requires @testing-library/jest-dom)
- **ALWAYS** check loading states explicitly: `expect(isLoading).toBe(false)`
- **ALWAYS** assert on data shape, not just presence

### Async Handling
- **CRITICAL**: **ALWAYS** `await` API calls and async operations
- **ALWAYS** use `waitFor()` for state that updates asynchronously
- **ALWAYS** set appropriate timeouts for debounced operations (2000ms)
- **NEVER** mix fake timers with `waitFor()`

# Documentation Templates

## Overview

This guide provides templates for documenting different types of business logic. Choose the appropriate template based on the type of feature you're analyzing.

---

## Template 1: API Endpoint / Request Handler

Use this template for documenting API endpoints, message handlers, or any request-processing logic.

```markdown
# [Feature Name] - Business Logic Documentation

## Overview

**Business Purpose**: [1-2 sentence description of what business problem this solves]

**Entry Point**: [e.g., POST /api/orders, OrderCreatedHandler, createOrder function]

**Technology Context**:
- Language: [detected]
- Framework: [detected]
- Architecture: [REST API, GraphQL, Message Handler, etc.]

---

## API Contract

### Request

**Endpoint**: `[METHOD] [PATH]`

**Headers**:
- `Authorization`: Bearer token (required)
- `Content-Type`: application/json

**Parameters**:

| Parameter | Type | Required | Validation | Description |
|-----------|------|----------|------------|-------------|
| customerId | string | Yes | UUID format | Customer identifier |
| amount | number | Yes | > 0 | Order amount in USD |
| items | array | Yes | min 1 item | Order line items |

**Request Example**:
```json
{
  "customerId": "550e8400-e29b-41d4-a716-446655440000",
  "amount": 99.99,
  "items": [...]
}
```

### Response

**Success Response (200/201)**:
```json
{
  "orderId": "...",
  "status": "PENDING",
  "createdAt": "..."
}
```

**Error Responses**:
- `400` Bad Request: Validation errors
- `401` Unauthorized: Invalid/missing token
- `403` Forbidden: Insufficient permissions
- `404` Not Found: Customer not found
- `500` Internal Server Error: System error

---

## Business Process Flow

### Flow Diagram

```mermaid
flowchart TB
    Start[Receive Request] --> Auth[Authenticate User]
    Auth -->|Invalid| Error401[401 Unauthorized]
    Auth -->|Valid| Validate[Validate Input]
    Validate -->|Invalid| Error400[400 Bad Request]
    Validate -->|Valid| CheckCustomer[Load Customer]
    CheckCustomer -->|Not Found| Error404[404 Not Found]
    CheckCustomer -->|Found| CheckInventory[Check Inventory]
    CheckInventory -->|Out of Stock| Error400b[400 Out of Stock]
    CheckInventory -->|Available| CreateOrder[Create Order]
    CreateOrder --> ReduceInv[Reduce Inventory]
    ReduceInv --> PublishEvent[Publish Order Created Event]
    PublishEvent --> Success[200 Success]
```

### Step-by-Step Flow

1. **Authentication**: Verify JWT token, extract user ID
2. **Authorization**: Check user has permission to create orders
3. **Validation**: Validate all input parameters (see Business Rules)
4. **Customer Lookup**: Load customer by ID, verify exists and active
5. **Inventory Check**: Verify all items are in stock
6. **Order Creation**: Create order record in database
7. **Inventory Update**: Reduce inventory for each item
8. **Event Publishing**: Publish `order.created` event
9. **Response**: Return order ID and initial status

**Transaction Boundary**: Steps 6-7 execute in a single database transaction

---

## Business Rules

### Validation Rules

1. **Customer ID**:
   - Required: Yes
   - Format: Valid UUID
   - Must exist in database
   - Customer must be active (status = 'ACTIVE')

2. **Amount**:
   - Required: Yes
   - Type: Number
   - Validation: Must be > 0
   - Validation: Must match sum of line item totals

3. **Items**:
   - Required: Yes
   - Type: Array
   - Validation: Must have at least 1 item
   - Validation: Each item must reference valid product
   - Validation: Each quantity must be > 0

### Business Constraints

1. **Inventory Enforcement**: Cannot create order if any item is out of stock
2. **Customer Credit**: Cannot create order if customer has exceeded credit limit
3. **Minimum Order**: Order total must be >= $10.00
4. **Maximum Order**: Order total must be <= $10,000.00

### Decision Logic

**Shipping Cost Calculation**:
- Free shipping if order total >= $100
- Standard shipping ($9.99) if order total < $100
- Express shipping (+$15.00) if requested and available in customer's region

---

## Data Model

### Entities

```mermaid
erDiagram
    Order ||--o{ OrderLine : contains
    Order }o--|| Customer : "placed by"
    OrderLine }o--|| Product : references

    Order {
        uuid id PK
        uuid customerId FK
        decimal amount
        string status
        timestamp createdAt
        timestamp updatedAt
    }

    OrderLine {
        uuid id PK
        uuid orderId FK
        uuid productId FK
        int quantity
        decimal unitPrice
        decimal lineTotal
    }

    Customer {
        uuid id PK
        string name
        string email
        string status
        decimal creditLimit
    }

    Product {
        uuid id PK
        string name
        decimal price
        int stockQuantity
    }
```

### Data Transformations

**Input (Request) → Domain**:
```
CreateOrderRequest
  → validate fields
  → load customer entity
  → load product entities
  → calculate line totals
  → create Order entity
```

**Domain → Output (Response)**:
```
Order entity
  → select public fields
  → format timestamps
  → mask sensitive data
  → return OrderResponse
```

---

## Integration Points

### 1. Database

**Tables Accessed**:
- `customers`: READ (lookup by ID)
- `products`: READ (lookup by ID), UPDATE (reduce stock)
- `orders`: CREATE
- `order_lines`: CREATE

**Transaction**: All writes in single transaction

### 2. Event Bus

**Event Published**: `order.created`

**Payload**:
```json
{
  "orderId": "...",
  "customerId": "...",
  "amount": 99.99,
  "itemCount": 3,
  "timestamp": "..."
}
```

**Consumers**: Inventory Service, Email Service, Analytics Service

---

## Cross-Cutting Concerns

### Security

- **Authentication**: JWT bearer token required
- **Authorization**: User must have `CREATE_ORDER` permission
- **Data Access**: Users can only create orders for themselves (unless admin)

### Error Handling

| Error Type | HTTP Status | Error Code | User Message |
|------------|-------------|------------|--------------|
| Validation Error | 400 | VALIDATION_ERROR | "Invalid input: {details}" |
| Customer Not Found | 404 | CUSTOMER_NOT_FOUND | "Customer not found" |
| Out of Stock | 400 | OUT_OF_STOCK | "Item {name} is out of stock" |
| System Error | 500 | INTERNAL_ERROR | "An error occurred. Please try again." |

### Logging

**Log Events**:
- Order creation attempt (INFO)
- Validation failures (WARN)
- Inventory updates (INFO)
- System errors (ERROR)

**Log Context**:
- User ID
- Customer ID
- Order ID (after creation)
- Correlation ID

---

## Key Files

| File | Role | Lines of Code |
|------|------|---------------|
| [`OrderController.js:45`](src/controllers/OrderController.js#L45) | HTTP endpoint handler | ~80 |
| [`OrderService.js:120`](src/services/OrderService.js#L120) | Business logic | ~150 |
| [`OrderRepository.js:88`](src/repositories/OrderRepository.js#L88) | Database operations | ~60 |
| [`Order.model.js:12`](src/models/Order.model.js#L12) | Entity definition | ~40 |

---

## Notes

- [Any important observations about the code]
- [Known issues or technical debt]
- [Performance considerations]
```

---

## Template 2: Background Job / Scheduled Task

Use this template for documenting batch jobs, cron jobs, or scheduled tasks.

```markdown
# [Job Name] - Business Logic Documentation

## Overview

**Business Purpose**: [What this job accomplishes]

**Schedule**: [Cron expression or schedule description]

**Trigger**: [Time-based, event-based, manual]

---

## Job Configuration

**Schedule**: `0 2 * * *` (Every day at 2:00 AM UTC)

**Timeout**: 30 minutes

**Concurrency**: Single instance (prevents overlapping runs)

**Retry Policy**: 3 attempts with exponential backoff

---

## Business Process Flow

### Flow Diagram

```mermaid
flowchart TB
    Start[Job Triggered] --> Lock[Acquire Lock]
    Lock -->|Lock Failed| Skip[Skip Execution]
    Lock -->|Lock Acquired| LoadData[Load Records to Process]
    LoadData --> CheckEmpty{Any Records?}
    CheckEmpty -->|No| Complete[Log: Nothing to Process]
    CheckEmpty -->|Yes| ProcessBatch[Process Batch]
    ProcessBatch --> UpdateRecords[Update Processed Records]
    UpdateRecords --> SendNotif[Send Notifications]
    SendNotif --> ReleaseLock[Release Lock]
    ReleaseLock --> Complete
```

### Processing Logic

1. **Acquire Lock**: Ensure only one instance runs at a time
2. **Load Records**: Select all records matching criteria
3. **Process Each Record**: Apply business logic
4. **Update Status**: Mark records as processed
5. **Send Notifications**: Notify relevant parties
6. **Release Lock**: Allow next execution

---

## Business Rules

### Selection Criteria

Records are processed if:
- Status = 'PENDING'
- Created more than 24 hours ago
- Retry count < 3

### Processing Logic

For each record:
1. Validate data is still valid
2. Apply business transformation
3. Call external system
4. Update status based on result
5. Increment retry count if failed

---

## Data Model

[Include relevant entities and their relationships]

---

## Integration Points

[List systems interacted with]

---

## Error Handling

| Error Type | Action |
|------------|--------|
| Transient Error | Increment retry count, try again next run |
| Permanent Error | Mark as failed, send alert |
| System Error | Release lock, log error, abort job |

---

## Monitoring

**Metrics**:
- Records processed (count)
- Success rate (percentage)
- Processing duration (milliseconds)
- Error count by type

**Alerts**:
- Job duration > 30 minutes
- Success rate < 95%
- Job hasn't run in > 25 hours

---

## Key Files

[List files and their roles]
```

---

## Template 3: Data Transformation / ETL Process

```markdown
# [Transformation Name] - Business Logic Documentation

## Overview

**Business Purpose**: [What data is being transformed and why]

**Source**: [Where data comes from]

**Destination**: [Where data goes]

**Frequency**: [Real-time, batch, on-demand]

---

## Data Flow

```mermaid
flowchart LR
    Source[Source System] --> Extract[Extract]
    Extract --> Transform[Transform]
    Transform --> Validate[Validate]
    Validate --> Load[Load]
    Load --> Destination[Destination System]
```

---

## Extraction

**Source**: [Database, API, File, etc.]

**Selection Criteria**: [What records are extracted]

**Extraction Method**: [Full load, incremental, CDC]

---

## Transformation Rules

### Field Mappings

| Source Field | Transformation | Destination Field |
|--------------|----------------|-------------------|
| customer_id | Direct copy | customerId |
| first_name + last_name | Concatenate with space | fullName |
| created_date | Format as ISO 8601 | createdAt |

### Business Rules

1. **Rule Name**: [Description and logic]
2. **Rule Name**: [Description and logic]

### Data Enrichment

[What additional data is added and from where]

---

## Validation

**Pre-Transformation Validation**:
- [Checks performed on source data]

**Post-Transformation Validation**:
- [Checks performed on transformed data]

**Error Handling**:
- Invalid records logged to error table
- Valid records continue processing

---

## Loading

**Destination**: [System/table name]

**Load Strategy**: [Insert, Upsert, Merge]

**Transaction**: [Batched or individual]

---

## Monitoring

**Success Metrics**:
- Records extracted
- Records transformed
- Records loaded
- Error count

---

## Key Files

[List files and their roles]
```

---

## Template 4: Event Handler / Message Consumer

```markdown
# [Event/Message Name] Handler - Business Logic Documentation

## Overview

**Business Purpose**: [What business process this handler supports]

**Event Source**: [Which system publishes the event]

**Event Name**: `event.name`

---

## Event Contract

**Event Schema**:
```json
{
  "eventId": "uuid",
  "eventType": "order.created",
  "timestamp": "ISO 8601",
  "payload": {
    "orderId": "uuid",
    "customerId": "uuid",
    "amount": "number"
  }
}
```

---

## Processing Logic

```mermaid
flowchart TB
    Receive[Receive Event] --> Validate[Validate Event]
    Validate -->|Invalid| Reject[Send to Dead Letter Queue]
    Validate -->|Valid| Dedup[Check for Duplicates]
    Dedup -->|Duplicate| Ack[Acknowledge & Skip]
    Dedup -->|New| Process[Process Event]
    Process -->|Success| UpdateState[Update State]
    UpdateState --> PublishResult[Publish Result Event]
    PublishResult --> Ack2[Acknowledge]
    Process -->|Error| Retry[Retry with Backoff]
```

### Idempotency

**Strategy**: [How duplicates are detected and handled]

**Deduplication Key**: [What field(s) identify duplicates]

**Deduplication Window**: [How long duplicates are tracked]

---

## Business Rules

[What business logic is applied when processing the event]

---

## Side Effects

**Database Operations**:
- [Tables modified]

**Events Published**:
- [Events published as a result]

**External Calls**:
- [APIs called]

---

## Error Handling

| Error Type | Retry | Action |
|------------|-------|--------|
| Validation Error | No | Send to DLQ |
| Transient Error | Yes (3x) | Retry with backoff |
| Fatal Error | No | Log and alert |

---

## Key Files

[List files and their roles]
```

---

## Template 5: Frontend Component / Page

Use this template for documenting frontend components, pages, or user workflows.

```markdown
# [Component/Page Name] - Business Logic Documentation

## Overview

**Business Purpose**: [What user need or business problem this UI solves]

**Entry Point**: [Page route, component location, user navigation path]

**Technology Context**:
- Framework: [React, Vue, Angular, Svelte, etc.]
- State Management: [Redux, Zustand, Pinia, Context, etc.]
- Styling: [CSS Modules, Styled Components, Tailwind, etc.]

---

## User Journey

### User Flow Diagram

```mermaid
flowchart TB
    Start[User Lands on Page] --> CheckAuth{User Authenticated?}
    CheckAuth -->|No| Redirect[Redirect to Login]
    CheckAuth -->|Yes| LoadData[Load Orders from API]
    LoadData -->|Success| Display[Display Order List]
    LoadData -->|Error| ShowError[Show Error Message]
    Display --> UserAction{User Action}
    UserAction -->|Click Order| ViewDetail[Navigate to Order Detail]
    UserAction -->|Click Delete| ConfirmModal[Show Confirmation Modal]
    ConfirmModal -->|Cancel| Display
    ConfirmModal -->|Confirm| DeleteOrder[Call Delete API]
    DeleteOrder -->|Success| RefreshList[Refresh Order List]
    DeleteOrder -->|Error| ShowError
```

### Step-by-Step User Flow

1. **Page Load**: User navigates to /orders
2. **Authentication Check**: Verify user is logged in
3. **Data Loading**: Fetch orders from API, show loading spinner
4. **Display**: Render order list with filters and search
5. **User Interactions**:
   - View order details (navigate to /orders/:id)
   - Delete order (show confirmation modal, call API, refresh list)
   - Filter orders (client-side filtering)
   - Search orders (debounced search)

---

## UI Components

### Component Hierarchy

```
OrderListPage
├── SearchBar (search input with debounce)
├── FilterBar (category and status filters)
├── LoadingSpinner (shown while loading)
├── ErrorMessage (shown on error)
├── EmptyState (shown when no results)
└── OrderGrid
    └── OrderCard (for each order)
        ├── OrderHeader
        ├── OrderDetails
        └── OrderActions
            ├── ViewButton
            └── DeleteButton
```

### Key Components

**OrderListPage** - Main page component
- Location: [`src/pages/OrderListPage.tsx`](src/pages/OrderListPage.tsx)
- Responsibilities:
  - Fetch orders on mount
  - Handle search and filter state
  - Manage loading/error states
  - Handle order deletion

**OrderCard** - Individual order display
- Location: [`src/components/OrderCard.tsx`](src/components/OrderCard.tsx)
- Props: order object, onDelete callback
- Displays: order ID, customer, amount, status, actions

---

## Business Rules

### Display Rules

1. **Order Status Colors**:
   - PENDING: Yellow badge
   - PROCESSING: Blue badge
   - SHIPPED: Green badge
   - CANCELLED: Red badge
   - COMPLETED: Gray badge

2. **Action Availability**:
   - Delete button: Only shown for PENDING or CANCELLED orders
   - View button: Always available
   - Edit button: Only for admins and PENDING orders

### Validation Rules

1. **Search Input**:
   - Minimum 2 characters to trigger search
   - Debounced by 300ms
   - Searches in: order ID, customer name, customer email

2. **Filters**:
   - Status filter: Can select multiple statuses (OR logic)
   - Date range: Start date must be before end date
   - Combined with search using AND logic

### Business Constraints

- Only users with ROLE_USER or ROLE_ADMIN can view orders
- Only users with ROLE_ADMIN can delete orders
- Maximum 100 orders displayed per page (pagination)

---

## State Management

### Component State

```typescript
interface OrderListState {
  orders: Order[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  statusFilter: OrderStatus[];
  currentPage: number;
}
```

### State Updates

**Load Orders**:
```
setLoading(true) →
API call →
  Success: setOrders(data), setLoading(false)
  Error: setError(message), setLoading(false)
```

**Delete Order**:
```
Open confirmation modal →
User confirms →
  setDeleting(orderId) →
  API call →
    Success: remove from orders array, show toast
    Error: show error toast, keep order in list
```

**Search/Filter**:
```
User types in search → debounce 300ms →
  setSearchTerm(value) →
  filteredOrders = useMemo(filter logic)
```

---

## Data Model

### Order Entity (Frontend)

```typescript
interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  currency: string;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string; // ISO 8601
  updatedAt: string;
}

enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}
```

### Data Transformations

**API Response → Display**:
```typescript
// Format currency
const displayAmount = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: order.currency
}).format(order.amount);

// Format date
const displayDate = new Date(order.createdAt).toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric'
});
```

---

## API Integration

### Endpoints Used

**GET /api/orders**
- Purpose: Fetch all orders for current user
- Query params: page, size, sort
- Response: `{ data: Order[], total: number }`
- Caching: 5 minutes via React Query

**DELETE /api/orders/:id**
- Purpose: Delete an order
- Auth: Required (Bearer token)
- Success: 204 No Content
- Error: 403 Forbidden (not authorized), 404 Not Found

### API Call Pattern

```typescript
// Using React Query
const { data, loading, error } = useQuery({
  queryKey: ['orders', page],
  queryFn: () => api.getOrders({ page, size: 20 }),
  staleTime: 5 * 60 * 1000 // 5 minutes
});

// Delete mutation with optimistic update
const deleteMutation = useMutation({
  mutationFn: (orderId) => api.deleteOrder(orderId),
  onMutate: async (orderId) => {
    // Optimistically remove from UI
    await queryClient.cancelQueries({ queryKey: ['orders'] });
    const previousOrders = queryClient.getQueryData(['orders']);
    queryClient.setQueryData(['orders'], (old) =>
      old.filter(o => o.id !== orderId)
    );
    return { previousOrders };
  },
  onError: (err, orderId, context) => {
    // Rollback on error
    queryClient.setQueryData(['orders'], context.previousOrders);
  },
  onSuccess: () => {
    // Invalidate to refetch
    queryClient.invalidateQueries({ queryKey: ['orders'] });
  }
});
```

---

## User Interactions

### Click Handlers

| Element | Event | Action |
|---------|-------|--------|
| Order Card | onClick | Navigate to /orders/:id |
| Delete Button | onClick | Show confirmation modal |
| Confirm Delete | onClick | Call DELETE API, update list |
| Cancel Delete | onClick | Close modal |
| Search Input | onChange (debounced) | Filter orders client-side |
| Status Filter | onChange | Filter orders client-side |
| Pagination Next | onClick | Load next page from API |

### Keyboard Navigation

- Tab: Navigate through interactive elements
- Enter: Activate focused button or link
- Escape: Close open modals
- Arrow keys: Navigate through order cards (optional)

---

## Error Handling

### Error Types

| Error Type | User Message | UI Behavior |
|------------|--------------|-------------|
| Network Error | "Unable to connect. Please check your connection." | Show retry button |
| 401 Unauthorized | "Session expired. Please log in again." | Redirect to login |
| 403 Forbidden | "You don't have permission to perform this action." | Disable action buttons |
| 404 Not Found | "Order not found." | Show in toast, refresh list |
| 500 Server Error | "Something went wrong. Please try again later." | Show error banner |

### Error Boundaries

- Root error boundary catches unhandled errors
- Shows generic error page with refresh button
- Logs errors to error tracking service (Sentry)

---

## Accessibility

### ARIA Labels

- Search input: `aria-label="Search orders"`
- Filter dropdown: `aria-label="Filter by status"`
- Delete button: `aria-label="Delete order {orderId}"`
- Loading spinner: `aria-label="Loading orders" role="status"`

### Keyboard Support

- All interactive elements are keyboard accessible
- Focus visible styles on all focusable elements
- Tab order follows visual layout

### Screen Reader Announcements

- Order count: "Showing 15 of 127 orders"
- Loading: "Loading orders"
- Error: Error message announced via aria-live region
- Delete success: "Order deleted successfully" announced

---

## Performance

### Optimizations

1. **Code Splitting**: Page lazy-loaded with React.lazy()
2. **Memoization**: Filter logic memoized with useMemo
3. **Debouncing**: Search input debounced by 300ms
4. **Virtual Scrolling**: Used for lists > 100 items
5. **Image Optimization**: Product images lazy-loaded

### Loading States

- Initial load: Full-page skeleton
- Pagination: Loading spinner in footer
- Delete action: Spinner on delete button
- Optimistic updates: Immediate UI feedback

---

## Key Files

| File | Role | Lines of Code |
|------|------|---------------|
| [`OrderListPage.tsx`](src/pages/OrderListPage.tsx) | Main page component | ~150 |
| [`OrderCard.tsx`](src/components/OrderCard.tsx) | Order display component | ~80 |
| [`useOrders.ts`](src/hooks/useOrders.ts) | Data fetching hook | ~50 |
| [`orderApi.ts`](src/api/orderApi.ts) | API client | ~40 |
| [`orderUtils.ts`](src/utils/orderUtils.ts) | Filter/search logic | ~60 |

---

## Notes

- Consider adding bulk actions (delete multiple orders)
- Search could be moved to backend for better performance with large datasets
- Consider adding export to CSV functionality
```

---

## Template Selection Guide

Choose the template based on the feature type:

| Feature Type | Use Template |
|--------------|--------------|
| **Backend** | |
| REST API endpoint | Template 1: API Endpoint |
| GraphQL resolver | Template 1: API Endpoint |
| tRPC procedure | Template 1: API Endpoint |
| Cron job | Template 2: Background Job |
| Scheduled task | Template 2: Background Job |
| Worker | Template 2: Background Job |
| Data pipeline | Template 3: Data Transformation |
| ETL process | Template 3: Data Transformation |
| Event handler | Template 4: Event Handler |
| Message consumer | Template 4: Event Handler |
| **Frontend** | |
| React/Vue/Angular component | Template 5: Frontend Component |
| Page component | Template 5: Frontend Component |
| User workflow | Template 5: Frontend Component |
| Form | Template 5: Frontend Component |
| Dashboard | Template 5: Frontend Component |
| **Full-Stack** | |
| Full user flow (frontend + backend) | Combine Templates 1 + 5 |
| Form submission flow | Combine Templates 1 + 5 |

---

## Customization

These templates are starting points. Customize them based on:
- Complexity of the feature
- Stakeholder needs
- Level of detail required
- Documentation purpose (knowledge transfer, API docs, migration planning)

Always include:
- Clear business purpose
- Business rules and logic
- Data model
- Integration points
- Error handling
- Code references

Optional sections (add if relevant):
- Performance characteristics
- Testing strategy
- Deployment considerations
- Backward compatibility
- Migration notes

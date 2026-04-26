# Business Logic Patterns

## Overview

This guide documents common business logic patterns that appear across different programming languages and frameworks. Understanding these patterns helps extract business logic in a language-independent way.

---

## Control Flow Patterns

### 1. Validation Pattern

**Purpose**: Verify input meets business rules before processing

**Common Implementations**:
- Guard clauses (early returns)
- Validation functions/methods
- Schema validation libraries
- Decorator/annotation-based validation

**What to Document**:
- All validation rules
- Error messages for each rule
- Order of validation (which runs first)
- Whether validation stops at first error or collects all errors

**Example Across Languages**:

```javascript
// JavaScript/TypeScript
function createOrder(data) {
  if (!data.customerId) throw new Error("Customer ID required");
  if (data.amount <= 0) throw new Error("Amount must be positive");
  // process order
}
```

```python
# Python
def create_order(data):
    if not data.get('customer_id'):
        raise ValueError("Customer ID required")
    if data.get('amount', 0) <= 0:
        raise ValueError("Amount must be positive")
    # process order
```

```java
// Java
public Order createOrder(OrderRequest data) {
    if (data.getCustomerId() == null)
        throw new IllegalArgumentException("Customer ID required");
    if (data.getAmount() <= 0)
        throw new IllegalArgumentException("Amount must be positive");
    // process order
}
```

**Business Logic to Extract**:
- `customerId` is required
- `amount` must be positive
- Validation happens before processing

---

### 2. Decision/Branching Pattern

**Purpose**: Choose different logic paths based on conditions

**Common Implementations**:
- if/else statements
- switch/case statements
- Strategy pattern
- Rule engines
- Polymorphism

**What to Document**:
- All conditions and their criteria
- What happens in each branch
- Default/fallback behavior
- Whether branches are mutually exclusive

**Example**:

```javascript
// Status-based logic
function processPayment(order) {
  if (order.status === 'PENDING') {
    return chargeCard(order);
  } else if (order.status === 'PAID') {
    return shipOrder(order);
  } else if (order.status === 'CANCELLED') {
    return refundCustomer(order);
  }
  throw new Error(`Unknown status: ${order.status}`);
}
```

**Business Logic to Extract**:
- PENDING orders → charge card
- PAID orders → ship order
- CANCELLED orders → refund customer
- Unknown status → error

---

### 3. Calculation Pattern

**Purpose**: Compute derived values using business formulas

**Common Implementations**:
- Mathematical expressions
- Formula functions
- Aggregation queries
- Reduce/fold operations

**What to Document**:
- The formula or algorithm
- All inputs and their units
- Output and its meaning
- Edge cases (division by zero, overflow, rounding)

**Example**:

```javascript
// Order total calculation
function calculateTotal(orderLines) {
  const subtotal = orderLines.reduce((sum, line) =>
    sum + (line.quantity * line.unitPrice), 0
  );
  const tax = subtotal * 0.08; // 8% tax
  const shipping = subtotal > 100 ? 0 : 9.99; // Free shipping over $100
  return subtotal + tax + shipping;
}
```

**Business Logic to Extract**:
- Subtotal = sum of (quantity × unit price) for each line
- Tax = 8% of subtotal
- Shipping = $9.99 if subtotal <= $100, otherwise free
- Total = subtotal + tax + shipping

---

### 4. State Transition Pattern

**Purpose**: Manage entity lifecycle and state changes

**Common Implementations**:
- State machines
- Status field updates
- Workflow engines
- Event sourcing

**What to Document**:
- All possible states
- Valid transitions (from → to)
- What triggers each transition
- Actions performed during transition
- Guards (conditions that prevent transition)

**Example**:

```python
# Order state machine
def submit_order(order):
    if order.status != 'DRAFT':
        raise InvalidStateError("Can only submit draft orders")

    validate_order(order)
    order.status = 'SUBMITTED'
    order.submitted_at = datetime.now()
    notify_warehouse(order)

def approve_order(order):
    if order.status != 'SUBMITTED':
        raise InvalidStateError("Can only approve submitted orders")

    check_inventory(order)
    order.status = 'APPROVED'
    order.approved_at = datetime.now()
```

**Business Logic to Extract**:
- States: DRAFT, SUBMITTED, APPROVED
- DRAFT → SUBMITTED: requires validation, notifies warehouse
- SUBMITTED → APPROVED: requires inventory check
- Invalid transitions raise errors

---

## Data Flow Patterns

### 5. Transformation Pipeline Pattern

**Purpose**: Convert data through multiple stages

**Common Implementations**:
- Chain of function calls
- Pipeline/pipe operators
- Stream processing
- Middleware chains

**What to Document**:
- Each transformation step
- Input/output format of each step
- Data enrichment (what's added)
- Data filtering (what's removed)

**Example**:

```javascript
// Data transformation pipeline
function processUser(rawData) {
  return cleanData(rawData)
    .then(validateData)
    .then(enrichWithDefaults)
    .then(saveToDatabase)
    .then(sendWelcomeEmail);
}
```

**Business Logic to Extract**:
1. Clean raw data (trim, normalize)
2. Validate cleaned data
3. Add default values
4. Save to database
5. Send welcome email

---

### 6. Aggregation Pattern

**Purpose**: Summarize or group data

**Common Implementations**:
- GROUP BY queries
- Map/reduce operations
- Aggregation pipelines
- Statistical functions

**What to Document**:
- What's being aggregated
- Grouping criteria
- Aggregation functions (sum, avg, count, etc.)
- Filters applied before/after aggregation

**Example**:

```sql
-- Sales summary by region
SELECT
  region,
  COUNT(*) as order_count,
  SUM(amount) as total_revenue,
  AVG(amount) as avg_order_value
FROM orders
WHERE status = 'COMPLETED'
GROUP BY region
HAVING total_revenue > 10000;
```

**Business Logic to Extract**:
- Group completed orders by region
- Calculate: order count, total revenue, average order value
- Only include regions with revenue > $10,000

---

### 7. Enrichment Pattern

**Purpose**: Add data from other sources

**Common Implementations**:
- JOIN queries
- Separate API calls
- Cache lookups
- Reference data loading

**What to Document**:
- Source of enrichment data
- Join/lookup criteria
- What data is added
- Fallback if enrichment fails

**Example**:

```javascript
// Enrich order with customer data
async function enrichOrder(order) {
  const customer = await getCustomer(order.customerId);
  const shippingAddress = await getAddress(customer.shippingAddressId);

  return {
    ...order,
    customerName: customer.name,
    customerEmail: customer.email,
    shippingAddress: shippingAddress
  };
}
```

**Business Logic to Extract**:
- Order enriched with customer name and email
- Customer looked up by customerId
- Shipping address looked up from customer's shippingAddressId

---

## Integration Patterns

### 8. Request/Response Pattern

**Purpose**: Synchronous communication with external systems

**Common Implementations**:
- HTTP REST calls
- RPC calls
- Database queries
- File reads

**What to Document**:
- Target system
- Request format
- Response format
- Error handling
- Timeout configuration
- Retry logic

**Example**:

```javascript
// Call payment gateway
async function chargeCard(payment) {
  try {
    const response = await paymentGateway.charge({
      amount: payment.amount,
      cardToken: payment.cardToken,
      currency: 'USD'
    });

    return {
      transactionId: response.id,
      status: response.status
    };
  } catch (error) {
    if (error.code === 'INSUFFICIENT_FUNDS') {
      throw new PaymentError('Insufficient funds');
    }
    throw new PaymentError('Payment failed');
  }
}
```

**Business Logic to Extract**:
- Calls external payment gateway
- Sends: amount, card token, currency (USD)
- Returns: transaction ID and status
- Handles insufficient funds error specifically
- Other errors result in generic payment failure

---

### 9. Event Publishing Pattern

**Purpose**: Asynchronous notification of state changes

**Common Implementations**:
- Message queues (RabbitMQ, Kafka)
- Event buses
- Webhooks
- Database triggers

**What to Document**:
- Event name/type
- When event is published
- Event payload structure
- Consumers (who listens)
- Ordering guarantees
- Idempotency handling

**Example**:

```javascript
// Publish order created event
function createOrder(orderData) {
  const order = saveOrder(orderData);

  eventBus.publish('order.created', {
    orderId: order.id,
    customerId: order.customerId,
    amount: order.amount,
    timestamp: new Date()
  });

  return order;
}
```

**Business Logic to Extract**:
- After order created, publishes `order.created` event
- Event payload: orderId, customerId, amount, timestamp
- Event published after successful save (implies transaction boundary)

---

### 10. Database Transaction Pattern

**Purpose**: Ensure data consistency across multiple operations

**Common Implementations**:
- BEGIN/COMMIT/ROLLBACK
- Transaction annotations
- Unit of Work pattern
- Saga pattern (distributed)

**What to Document**:
- Transaction boundaries (what's included)
- Isolation level
- Rollback conditions
- Compensating actions (for sagas)

**Example**:

```java
@Transactional
public Order processOrder(OrderRequest request) {
    // All operations in one transaction
    Order order = createOrder(request);
    reduceInventory(order.getItems());
    chargeCustomer(order.getAmount());
    sendConfirmation(order);
    return order;
}
```

**Business Logic to Extract**:
- Single transaction includes:
  1. Create order
  2. Reduce inventory
  3. Charge customer
  4. Send confirmation
- If any step fails, all changes are rolled back

---

## Cross-Cutting Patterns

### 11. Authorization Pattern

**Purpose**: Control access to operations and data

**Common Implementations**:
- Role-based access control (RBAC)
- Attribute-based access control (ABAC)
- Permission checks
- Row-level security

**What to Document**:
- Required roles/permissions
- Resource ownership checks
- Data filtering by permission
- Admin overrides

**Example**:

```javascript
function deleteOrder(orderId, user) {
  const order = getOrder(orderId);

  // Business rule: only order owner or admin can delete
  if (order.customerId !== user.id && !user.roles.includes('ADMIN')) {
    throw new ForbiddenError('Cannot delete order');
  }

  // Business rule: cannot delete shipped orders
  if (order.status === 'SHIPPED') {
    throw new BusinessRuleError('Cannot delete shipped order');
  }

  deleteOrderFromDb(orderId);
}
```

**Business Logic to Extract**:
- Only order owner or admin can delete orders
- Shipped orders cannot be deleted (business rule)

---

### 12. Caching Pattern

**Purpose**: Improve performance by storing computed results

**Common Implementations**:
- In-memory cache (Redis, Memcached)
- Application-level cache
- Database query cache
- CDN caching

**What to Document**:
- What is cached
- Cache key strategy
- TTL (time to live)
- Cache invalidation rules
- Cache miss behavior

**Example**:

```javascript
async function getUserProfile(userId) {
  const cacheKey = `user:${userId}`;

  // Try cache first
  let profile = await cache.get(cacheKey);
  if (profile) return profile;

  // Cache miss - load from database
  profile = await db.users.findById(userId);

  // Store in cache for 5 minutes
  await cache.set(cacheKey, profile, { ttl: 300 });

  return profile;
}
```

**Business Logic to Extract**:
- User profiles cached for 5 minutes
- Cache key format: `user:{userId}`
- On cache miss, loads from database and populates cache

---

## How to Apply These Patterns

When analyzing code:

1. **Identify the pattern** — recognize which pattern is being used
2. **Extract the business logic** — focus on what's being done, not how
3. **Document the rules** — write clear business rules
4. **Show examples** — use concrete examples from the code
5. **Link to code** — reference specific files and line numbers

## Pattern Combinations

Real-world code often combines multiple patterns:

```javascript
// Combines: Validation + Decision + Calculation + Transaction + Event
async function processRefund(refundRequest, user) {
  // Validation pattern
  validateRefundRequest(refundRequest);

  // Authorization pattern
  checkRefundPermission(user);

  // Decision pattern
  const refundAmount = calculateRefundAmount(refundRequest);

  // Transaction pattern
  await db.transaction(async (tx) => {
    await tx.orders.updateStatus(refundRequest.orderId, 'REFUNDED');
    await tx.refunds.create({
      orderId: refundRequest.orderId,
      amount: refundAmount,
      reason: refundRequest.reason
    });
    await tx.payments.createReversal(refundAmount);
  });

  // Event pattern
  await eventBus.publish('refund.processed', {
    orderId: refundRequest.orderId,
    amount: refundAmount
  });
}
```

**Business Logic to Extract**:
- Validates refund request
- Checks user has refund permission
- Calculates refund amount based on request
- Updates order status to REFUNDED (in transaction)
- Creates refund record (in transaction)
- Creates payment reversal (in transaction)
- Publishes refund.processed event
- All database changes are atomic (transaction)

---

## Frontend-Specific Patterns

### 13. Form Handling Pattern

**Purpose**: Capture, validate, and submit user input

**Common Implementations**:
- Controlled components (React)
- Two-way binding (Vue, Angular)
- Form libraries (Formik, React Hook Form, VeeValidate)
- Native form submission

**What to Document**:
- Form fields and their validation rules
- When validation occurs (on blur, on change, on submit)
- How errors are displayed
- Submit behavior (API call, navigation, etc.)
- Success/failure handling

**Example**:

```javascript
// React form handling
function OrderForm() {
  const [formData, setFormData] = useState({ customerId: '', amount: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.customerId) {
      newErrors.customerId = 'Customer ID is required';
    }
    if (formData.amount <= 0) {
      newErrors.amount = 'Amount must be positive';
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      await createOrder(formData);
      navigate('/success');
    } catch (error) {
      setErrors({ submit: 'Failed to create order' });
    }
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

**Business Logic to Extract**:
- Customer ID is required (client-side validation)
- Amount must be positive (client-side validation)
- Validation runs on submit, before API call
- On success: navigate to success page
- On error: display error message

---

### 14. Navigation/Routing Pattern

**Purpose**: Control user flow through the application

**Common Implementations**:
- React Router, Vue Router, Angular Router
- Route guards/middleware
- Programmatic navigation
- Conditional redirects

**What to Document**:
- Routes and their access rules
- Protected routes (authentication/authorization required)
- Navigation triggers (user action, success callback, timeout)
- Query parameters and route params
- Redirect logic

**Example**:

```javascript
// Protected route with auth check
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner />;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.roles.includes('ADMIN')) {
    return <Navigate to="/forbidden" replace />;
  }

  return children;
}

// Usage
<Route path="/admin" element={
  <ProtectedRoute>
    <AdminDashboard />
  </ProtectedRoute>
} />
```

**Business Logic to Extract**:
- /admin route requires authentication
- User must have ADMIN role to access
- Unauthenticated users redirected to /login
- Unauthorized users redirected to /forbidden
- Shows loading spinner while checking auth

---

### 15. State Management Pattern

**Purpose**: Manage application state across components

**Common Implementations**:
- Redux, Zustand, Jotai (React)
- Pinia, Vuex (Vue)
- NgRx (Angular)
- Context API, React Query, SWR

**What to Document**:
- State shape and structure
- Actions/mutations that modify state
- When state updates occur
- Derived/computed state
- State persistence (localStorage, etc.)

**Example**:

```javascript
// Redux-style state management
const orderSlice = createSlice({
  name: 'orders',
  initialState: { items: [], loading: false, error: null },
  reducers: {
    fetchOrdersStart(state) {
      state.loading = true;
      state.error = null;
    },
    fetchOrdersSuccess(state, action) {
      state.loading = false;
      state.items = action.payload;
    },
    fetchOrdersError(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    addOrder(state, action) {
      state.items.push(action.payload);
    }
  }
});

// Async action
async function fetchOrders(dispatch) {
  dispatch(fetchOrdersStart());
  try {
    const orders = await api.getOrders();
    dispatch(fetchOrdersSuccess(orders));
  } catch (error) {
    dispatch(fetchOrdersError(error.message));
  }
}
```

**Business Logic to Extract**:
- Orders state contains: items array, loading flag, error message
- fetchOrders action: sets loading, calls API, updates items or error
- addOrder action: adds new order to existing items array
- Loading state shown while fetching
- Errors displayed to user

---

### 16. Conditional Rendering Pattern

**Purpose**: Show/hide UI based on state or permissions

**Common Implementations**:
- if/else in JSX
- Ternary operators
- Logical && operator
- v-if/v-show directives (Vue)
- *ngIf directive (Angular)

**What to Document**:
- What conditions control visibility
- What's shown in each case
- Loading states
- Empty states
- Error states

**Example**:

```javascript
function OrderList({ userId }) {
  const { orders, loading, error } = useOrders(userId);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage>Failed to load orders: {error}</ErrorMessage>;
  }

  if (orders.length === 0) {
    return <EmptyState>No orders found</EmptyState>;
  }

  return (
    <div>
      {orders.map(order => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  );
}
```

**Business Logic to Extract**:
- Shows loading spinner while fetching orders
- Shows error message if fetch fails
- Shows empty state if no orders exist
- Shows order list if orders exist

---

### 17. Optimistic Update Pattern

**Purpose**: Update UI immediately before server confirms

**Common Implementations**:
- React Query mutations
- Optimistic Redux updates
- Manual rollback on error

**What to Document**:
- What action triggers optimistic update
- How UI changes immediately
- What happens on server success
- What happens on server error (rollback)

**Example**:

```javascript
function LikeButton({ postId, initialLikes }) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = async () => {
    // Optimistic update
    const previousLikes = likes;
    const previousIsLiked = isLiked;
    setLikes(likes + 1);
    setIsLiked(true);

    try {
      await api.likePost(postId);
      // Success - optimistic update was correct
    } catch (error) {
      // Rollback on error
      setLikes(previousLikes);
      setIsLiked(previousIsLiked);
      showError('Failed to like post');
    }
  };

  return <button onClick={handleLike}>{likes} Likes</button>;
}
```

**Business Logic to Extract**:
- Like count increases immediately on click (optimistic)
- UI shows liked state immediately
- If API call succeeds: no further action
- If API call fails: revert to previous count and state, show error

---

### 18. Data Loading Pattern

**Purpose**: Fetch and display data from API

**Common Implementations**:
- useEffect + fetch (React)
- React Query, SWR, Apollo (React)
- Async computed properties (Vue)
- Observables (Angular)

**What to Document**:
- When data is fetched (on mount, on trigger, on interval)
- Loading, success, and error states
- Caching strategy
- Refresh/refetch logic
- Pagination or infinite scroll

**Example**:

```javascript
function ProductList({ category }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      setLoading(true);
      setError(null);

      try {
        const data = await api.getProducts({ category });
        if (!cancelled) {
          setProducts(data);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => { cancelled = true; };
  }, [category]); // Refetch when category changes

  // Render logic...
}
```

**Business Logic to Extract**:
- Products fetched when component mounts
- Products refetched when category changes
- Shows loading state during fetch
- Shows products on success
- Shows error message on failure
- Cleanup prevents state updates after unmount

---

### 19. Client-Side Filtering/Search Pattern

**Purpose**: Filter displayed data based on user input

**Common Implementations**:
- Filter function on array
- Debounced search input
- Multi-criteria filtering

**What to Document**:
- What fields are searchable/filterable
- Filter criteria (exact match, partial match, case-insensitive)
- Debounce/throttle settings
- How filters combine (AND vs OR)

**Example**:

```javascript
function ProductSearch() {
  const [allProducts, setAllProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');

  // Filter logic
  const filteredProducts = useMemo(() => {
    return allProducts.filter(product => {
      // Category filter
      if (category !== 'all' && product.category !== category) {
        return false;
      }

      // Search filter (case-insensitive, matches name or description)
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return (
          product.name.toLowerCase().includes(term) ||
          product.description.toLowerCase().includes(term)
        );
      }

      return true;
    });
  }, [allProducts, searchTerm, category]);

  return (
    <div>
      <input
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search products..."
      />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="all">All Categories</option>
        <option value="electronics">Electronics</option>
        <option value="clothing">Clothing</option>
      </select>
      <ProductGrid products={filteredProducts} />
    </div>
  );
}
```

**Business Logic to Extract**:
- Search filters by product name and description
- Search is case-insensitive
- Category filter narrows by exact category match
- Filters combine with AND logic (both must match)
- Filtering happens client-side (no API call)

---

### 20. Modal/Dialog Pattern

**Purpose**: Show focused content requiring user interaction

**Common Implementations**:
- Modal libraries
- Dialog element (HTML5)
- Custom overlay components

**What to Document**:
- What triggers modal open/close
- Modal content and purpose
- Required user actions (confirm, cancel, input)
- What happens on each action
- Backdrop click behavior

**Example**:

```javascript
function DeleteOrderModal({ orderId, isOpen, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleDelete = async () => {
    setLoading(true);
    setError(null);

    try {
      await api.deleteOrder(orderId);
      onConfirm(); // Trigger parent refresh
      onClose();
    } catch (err) {
      setError('Failed to delete order');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal onBackdropClick={onClose}>
      <h2>Delete Order</h2>
      <p>Are you sure you want to delete this order? This action cannot be undone.</p>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <ButtonGroup>
        <Button onClick={onClose} disabled={loading}>Cancel</Button>
        <Button onClick={handleDelete} loading={loading} variant="danger">
          Delete
        </Button>
      </ButtonGroup>
    </Modal>
  );
}
```

**Business Logic to Extract**:
- Modal shows confirmation before deleting order
- User can cancel (closes modal, no action)
- User can confirm (calls delete API)
- Shows loading state during delete
- On success: closes modal, triggers parent refresh
- On error: shows error message, keeps modal open
- Backdrop click closes modal (same as cancel)

---

## Language-Agnostic Documentation

Focus on **business concepts**, not implementation:

❌ **Too Technical**: "The `forEach` loop iterates over the `orderLines` array and uses the `reduce` function to sum the `lineTotal` property."

✅ **Business Focused**: "Calculate order total by summing the line totals for all order lines."

❌ **Too Technical**: "The method calls `paymentGateway.charge()` and wraps it in a try/catch block with specific error code handling."

✅ **Business Focused**: "Charge the customer's payment method. If insufficient funds, return specific error. For other failures, return generic payment error."

## Summary

These patterns provide a framework for understanding business logic across any technology stack. Focus on:
- **What** the code does (business logic)
- **Why** it does it (business rules)
- Not **how** it's implemented (technical details)

Use these patterns to structure your documentation and ensure you capture all important business logic.

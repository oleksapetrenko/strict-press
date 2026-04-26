# Diagram Guide for Business Logic Documentation

## Overview

Effective diagrams are essential for communicating business logic clearly. This guide shows how to create Mermaid diagrams that effectively visualize business processes, data models, and system interactions.

---

## Diagram Types

### 1. Flowchart — Business Process Flow

**Purpose**: Show the step-by-step flow of a business process

**When to Use**:
- Documenting workflows
- Showing decision points
- Illustrating error handling paths
- Visualizing state transitions

**Best Practices**:
- Start with trigger/entry point
- Show happy path as main flow
- Branch off for error paths
- End with clear outcomes
- Use descriptive labels
- Keep it readable (avoid crossing lines)

**Example**:

```mermaid
flowchart TB
    Start([User Submits Order]) --> Validate{Validate<br/>Input}

    Validate -->|Invalid| Error1[Return 400<br/>Validation Error]
    Validate -->|Valid| CheckStock{Check<br/>Inventory}

    CheckStock -->|Out of Stock| Error2[Return 400<br/>Out of Stock]
    CheckStock -->|In Stock| Reserve[Reserve Inventory]

    Reserve --> Charge[Charge Payment]
    Charge -->|Failed| Restore[Restore Inventory]
    Restore --> Error3[Return 400<br/>Payment Failed]

    Charge -->|Success| CreateOrder[Create Order Record]
    CreateOrder --> PublishEvent[Publish Order Created Event]
    PublishEvent --> Success([Return 201<br/>Order Created])

    Error1 --> End([End])
    Error2 --> End
    Error3 --> End
    Success --> End

    style Start fill:#e1f5ff
    style Success fill:#c8e6c9
    style Error1 fill:#ffcdd2
    style Error2 fill:#ffcdd2
    style Error3 fill:#ffcdd2
```

**Node Types**:
- `([text])` — Rounded ends for start/end
- `[text]` — Rectangles for process steps
- `{text}` — Diamonds for decisions
- `[(text)]` — Cylinders for database operations

**Styling Tips**:
- Blue for start nodes
- Green for success outcomes
- Red for error outcomes
- Yellow for decision points
- Gray for intermediate steps

---

### 2. Sequence Diagram — Interaction Flow

**Purpose**: Show how components interact over time

**When to Use**:
- API request/response flows
- Multi-service interactions
- Showing temporal ordering
- Illustrating synchronous vs asynchronous calls

**Best Practices**:
- List participants from left to right (caller to callee)
- Use clear, action-oriented labels
- Show both request and response
- Include error paths with notes
- Indicate async operations

**Example**:

```mermaid
sequenceDiagram
    actor User
    participant API
    participant AuthService
    participant OrderService
    participant PaymentGateway
    participant EventBus
    participant Database

    User->>+API: POST /orders
    API->>+AuthService: Validate Token
    AuthService-->>-API: User Info

    API->>+OrderService: Create Order
    OrderService->>+Database: Check Inventory
    Database-->>-OrderService: Stock Available

    OrderService->>+PaymentGateway: Charge Card

    alt Payment Success
        PaymentGateway-->>-OrderService: Transaction ID
        OrderService->>Database: Save Order
        OrderService->>EventBus: Publish order.created
        OrderService-->>-API: Order Created
        API-->>-User: 201 Created
    else Payment Failed
        PaymentGateway-->>OrderService: Payment Error
        OrderService-->>API: Payment Failed
        API-->>User: 400 Bad Request
    end
```

**Best Practices**:
- Use `actor` for human users
- Use `participant` for systems
- `+` and `-` show activation boxes
- `alt/else` for conditional flows
- `par` for parallel operations
- `opt` for optional steps
- `loop` for iterations

---

### 3. Entity Relationship Diagram — Data Model

**Purpose**: Show entities and their relationships

**When to Use**:
- Documenting database schema
- Showing domain model
- Illustrating data dependencies
- Explaining foreign key relationships

**Best Practices**:
- Include key fields (PK, FK, important attributes)
- Show field types
- Label relationships clearly
- Indicate cardinality (one-to-one, one-to-many, many-to-many)
- Group related entities

**Example**:

```mermaid
erDiagram
    Customer ||--o{ Order : places
    Customer {
        uuid id PK
        string name
        string email UK
        string status
        decimal creditLimit
        timestamp createdAt
    }

    Order ||--|{ OrderLine : contains
    Order {
        uuid id PK
        uuid customerId FK
        decimal totalAmount
        string status
        timestamp createdAt
        timestamp completedAt
    }

    OrderLine }o--|| Product : references
    OrderLine {
        uuid id PK
        uuid orderId FK
        uuid productId FK
        int quantity
        decimal unitPrice
        decimal lineTotal
    }

    Product ||--o{ InventoryItem : tracked-by
    Product {
        uuid id PK
        string sku UK
        string name
        decimal price
        string category
    }

    InventoryItem {
        uuid id PK
        uuid productId FK
        int quantity
        int reservedQuantity
        int availableQuantity
    }
```

**Relationship Syntax**:
- `||--||` — One to one
- `||--o{` — One to zero or many
- `||--|{` — One to one or many
- `}o--o{` — Zero or many to zero or many

**Field Annotations**:
- `PK` — Primary Key
- `FK` — Foreign Key
- `UK` — Unique Key

---

### 4. State Diagram — Entity Lifecycle

**Purpose**: Show how an entity transitions between states

**When to Use**:
- Documenting status workflows
- Showing valid state transitions
- Illustrating approval processes
- Explaining lifecycle management

**Best Practices**:
- Show all possible states
- Label transitions with triggers/actions
- Include guards (conditions) on transitions
- Show initial and final states
- Keep it simple (avoid too many states)

**Example**:

```mermaid
stateDiagram-v2
    [*] --> Draft: Create Order

    Draft --> Submitted: submit()
    Draft --> Cancelled: cancel()

    Submitted --> Approved: approve()<br/>[inventory available]
    Submitted --> Rejected: reject()<br/>[policy violation]
    Submitted --> Cancelled: cancel()

    Approved --> Processing: startProcessing()

    Processing --> Shipped: ship()
    Processing --> Failed: fail()

    Shipped --> Delivered: confirmDelivery()
    Shipped --> Returned: initiateReturn()

    Delivered --> Completed: completeOrder()
    Delivered --> Returned: initiateReturn()

    Returned --> Refunded: processRefund()

    Cancelled --> [*]
    Rejected --> [*]
    Failed --> [*]
    Completed --> [*]
    Refunded --> [*]

    note right of Approved
        Payment is charged
        Inventory is reserved
    end note

    note right of Shipped
        Tracking number assigned
        Customer notified
    end note
```

**Best Practices**:
- Label transitions with action/event
- Add guards in square brackets `[condition]`
- Use notes for side effects
- `[*]` represents start/end states
- Use `<br/>` for multi-line labels

---

### 5. Class Diagram — Code Structure

**Purpose**: Show classes and their relationships (when language-specific details matter)

**When to Use**:
- Documenting object-oriented designs
- Showing inheritance hierarchies
- Illustrating design patterns
- Explaining component dependencies

**Best Practices**:
- Include key methods and properties
- Show relationships (inheritance, composition, association)
- Focus on public interface
- Omit getters/setters unless important
- Group related classes

**Example**:

```mermaid
classDiagram
    class OrderService {
        +createOrder(request) Order
        +cancelOrder(orderId) void
        +getOrderStatus(orderId) Status
        -validateOrder(request) void
        -checkInventory(items) bool
    }

    class PaymentService {
        +chargeCard(payment) Transaction
        +refund(transactionId) Refund
    }

    class InventoryService {
        +checkAvailability(productId) int
        +reserveStock(items) Reservation
        +releaseStock(items) void
    }

    class Order {
        +uuid id
        +uuid customerId
        +decimal amount
        +Status status
        +timestamp createdAt
        +addLine(item) void
        +calculateTotal() decimal
    }

    class OrderLine {
        +uuid productId
        +int quantity
        +decimal unitPrice
        +getLineTotal() decimal
    }

    OrderService --> PaymentService: uses
    OrderService --> InventoryService: uses
    OrderService --> Order: creates
    Order "1" *-- "*" OrderLine: contains
```

**Relationship Symbols**:
- `<|--` — Inheritance (is-a)
- `*--` — Composition (owns)
- `o--` — Aggregation (has-a)
- `-->` — Association (uses)
- `..>` — Dependency

**Visibility**:
- `+` — Public
- `-` — Private
- `#` — Protected

---

### 6. Architecture Diagram — System Context

**Purpose**: Show high-level system architecture

**When to Use**:
- Documenting microservices
- Showing system boundaries
- Illustrating data flows
- Explaining service dependencies

**Example**:

```mermaid
graph TB
    subgraph "External"
        Client[Client Application]
        PaymentGW[Payment Gateway]
        EmailSvc[Email Service]
    end

    subgraph "API Gateway"
        Gateway[API Gateway<br/>Authentication & Routing]
    end

    subgraph "Services"
        OrderSvc[Order Service<br/>Order Processing]
        InventorySvc[Inventory Service<br/>Stock Management]
        CustomerSvc[Customer Service<br/>Customer Data]
    end

    subgraph "Data"
        OrderDB[(Order Database)]
        InventoryDB[(Inventory Database)]
        Cache[(Redis Cache)]
    end

    subgraph "Messaging"
        EventBus[Event Bus<br/>Kafka]
    end

    Client -->|HTTPS| Gateway
    Gateway --> OrderSvc
    Gateway --> CustomerSvc

    OrderSvc --> OrderDB
    OrderSvc --> InventorySvc
    OrderSvc --> PaymentGW
    OrderSvc --> EventBus

    InventorySvc --> InventoryDB
    InventorySvc --> Cache

    EventBus --> EmailSvc

    style Client fill:#e1f5ff
    style Gateway fill:#fff9c4
    style OrderSvc fill:#c8e6c9
    style InventorySvc fill:#c8e6c9
    style CustomerSvc fill:#c8e6c9
    style OrderDB fill:#b3e5fc
    style InventoryDB fill:#b3e5fc
```

**Best Practices**:
- Use subgraphs to group related components
- Show data flow with arrows
- Label connections with protocol/method
- Use shapes to indicate component types
- Include external dependencies

---

## General Diagramming Tips

### 1. Keep It Simple

❌ **Too Complex**:
```mermaid
flowchart TB
    A --> B
    A --> C
    A --> D
    B --> E
    B --> F
    C --> G
    C --> H
    D --> I
    E --> J
    F --> J
    G --> J
    H --> J
    I --> J
```

✅ **Simplified**:
```mermaid
flowchart TB
    Start[Start] --> Process[Process Data]
    Process --> Validate{Valid?}
    Validate -->|Yes| Success[Success]
    Validate -->|No| Error[Error]
```

### 2. Use Meaningful Labels

❌ **Vague**: `A --> B: Process`

✅ **Clear**: `OrderService --> PaymentGateway: Charge $99.99`

### 3. Show the Business Logic

Focus on **what** happens, not **how** it's implemented:

❌ **Too Technical**:
```mermaid
flowchart LR
    A[Call API] --> B[Parse JSON]
    B --> C[Map DTO]
    C --> D[Call Repository]
    D --> E[Execute Query]
```

✅ **Business Focused**:
```mermaid
flowchart LR
    Start[Receive Order] --> Validate[Validate Order]
    Validate --> Save[Save to Database]
    Save --> Notify[Notify Customer]
```

### 4. Use Color Purposefully

- **Green**: Success, completion
- **Red**: Errors, failures
- **Yellow**: Warnings, decisions
- **Blue**: Start points, inputs
- **Gray**: Normal processing steps

### 5. Add Code References

```mermaid
flowchart TB
    A["CreateOrder()<br/>OrderService.js:45"]
    B["ValidateOrder()<br/>OrderValidator.js:12"]
    A --> B
```

### 6. Break Down Complex Diagrams

Instead of one huge diagram, create multiple focused diagrams:

- **High-level flow**: Show main steps only
- **Detailed flows**: One diagram per major step
- **Error handling**: Separate diagram for error paths
- **Integration**: Separate diagram for external calls

---

## Diagram Checklist

Before finalizing a diagram, verify:

- [ ] Diagram renders correctly in Markdown viewers
- [ ] All labels are clear and descriptive
- [ ] Arrows show direction of flow
- [ ] Decision points have clear criteria
- [ ] Start and end points are obvious
- [ ] Color coding is consistent
- [ ] Code references are included (where applicable)
- [ ] Diagram is not too complex (< 15 nodes ideal)
- [ ] Business logic is evident (not just technical flow)

---

## Common Mistakes to Avoid

### 1. Too Many Nodes

❌ **Bad**: 30+ nodes in one diagram

✅ **Good**: Multiple simpler diagrams, each focused on one aspect

### 2. Unclear Flow Direction

❌ **Bad**: Arrows pointing in all directions

✅ **Good**: Top-to-bottom or left-to-right flow

### 3. Missing Decision Criteria

❌ **Bad**: `Decision --> Branch1` and `Decision --> Branch2`

✅ **Good**: `Decision -->|Amount > 100| Branch1` and `Decision -->|Amount <= 100| Branch2`

### 4. Technical Jargon

❌ **Bad**: `DTO Mapper --> Repository Layer --> ORM`

✅ **Good**: `Validate Order --> Save to Database --> Return Order ID`

### 5. No Context

❌ **Bad**: Starting mid-flow without showing the trigger

✅ **Good**: Always show what triggers the flow

---

## Mermaid Syntax Quick Reference

### Flowchart

```mermaid
flowchart TB
    A[Rectangle] --> B{Diamond}
    B -->|Yes| C([Rounded])
    B -->|No| D[(Cylinder)]
```

### Sequence Diagram

```mermaid
sequenceDiagram
    Alice->>Bob: Request
    Bob-->>Alice: Response
```

### ER Diagram

```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER {
        int id PK
    }
```

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> State1
    State1 --> State2: transition
    State2 --> [*]
```

### Class Diagram

```mermaid
classDiagram
    class Animal {
        +String name
        +makeSound()
    }
```

---

## Summary

Effective diagrams:
- Focus on business logic, not technical details
- Use appropriate diagram types for different purposes
- Keep diagrams simple and focused
- Use clear, descriptive labels
- Show decision criteria and conditions
- Include color coding for clarity
- Reference actual code locations
- Are part of a comprehensive documentation set

Remember: A diagram should make the business logic **clearer**, not more confusing!

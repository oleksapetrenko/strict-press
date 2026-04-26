# Mermaid Diagram Guide

## Overview

This guide provides patterns for creating comprehensive Mermaid diagrams to document Java/Spring Boot applications.

## Required Diagram Types

### 1. Service Map (Flowchart)

**Purpose**: Show all microservices and their communication patterns

```mermaid
graph TB
    Client[Client Application]
    Gateway["API Gateway
    Port 8080"]
    UserService["User Service
    Port 8081"]
    OrderService["Order Service
    Port 8082"]
    ProductService["Product Service
    Port 8083"]
    DB1[("Users DB
    PostgreSQL")]
    DB2[("Orders DB
    PostgreSQL")]
    Cache[(Redis Cache)]

    Client -->|HTTPS| Gateway
    Gateway -->|REST| UserService
    Gateway -->|REST| OrderService
    Gateway -->|REST| ProductService

    UserService -->|JDBC| DB1
    OrderService -->|JDBC| DB2
    OrderService -.->|Feign Client| UserService
    OrderService -.->|Feign Client| ProductService

    UserService -->|Cache| Cache
    OrderService -->|Cache| Cache

    style UserService fill:#e1f5ff,stroke:#0066cc,stroke-width:3px
    style OrderService fill:#e1f5ff,stroke:#0066cc,stroke-width:3px
    style ProductService fill:#e1f5ff,stroke:#0066cc,stroke-width:3px
```

### 2. Spring Layer Class Diagram

**Purpose**: Document Controller → Service → Repository → Entity flow

```mermaid
classDiagram
    class UserController {
        -UserService userService
        +listUsers(Pageable) Page~UserDTO~
        +getUser(Long) UserDTO
        +createUser(CreateUserRequest) UserDTO
        +updateUser(Long, UpdateUserRequest) UserDTO
        +deleteUser(Long) void
    }

    class UserService {
        -UserRepository userRepository
        -PasswordEncoder passwordEncoder
        +findAll(Pageable) Page~User~
        +findById(Long) Optional~User~
        +create(CreateUserRequest) User
        +update(Long, UpdateUserRequest) User
        +delete(Long) void
    }

    class UserRepository {
        <<interface>>
        +findByEmail(String) Optional~User~
        +findByStatus(UserStatus, Pageable) Page~User~
        +existsByEmail(String) boolean
    }

    class User {
        -Long id
        -String email
        -String name
        -String passwordHash
        -UserStatus status
        -LocalDateTime createdAt
        +getId() Long
        +getEmail() String
    }

    class UserDTO {
        +Long id
        +String email
        +String name
        +UserStatus status
    }

    UserController --> UserService : uses
    UserService --> UserRepository : uses
    UserRepository --> User : manages
    UserService --> User : transforms
    UserController --> UserDTO : returns
    UserService --> UserDTO : maps to
```

### 3. Database ER Diagram

**Purpose**: Show table relationships and key fields

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER ||--o| PAYMENT : has
    PRODUCT ||--o{ ORDER_ITEM : "included in"
    CATEGORY ||--o{ PRODUCT : categorizes

    USER {
        bigint id PK "PRIMARY KEY"
        varchar email UK "UNIQUE, NOT NULL, varchar(255)"
        varchar name "NOT NULL, varchar(100)"
        varchar password_hash "NOT NULL, varchar(255)"
        varchar status "DEFAULT 'ACTIVE', varchar(20)"
        timestamp created_at "NOT NULL"
        timestamp updated_at
    }

    ORDER {
        bigint id PK "PRIMARY KEY"
        bigint user_id FK "REFERENCES user(id)"
        varchar status "NOT NULL, varchar(20)"
        decimal total_amount "NOT NULL, decimal(10,2)"
        timestamp created_at "NOT NULL, indexed"
        timestamp updated_at
    }

    ORDER_ITEM {
        bigint id PK "PRIMARY KEY"
        bigint order_id FK "REFERENCES order(id)"
        bigint product_id FK "REFERENCES product(id)"
        int quantity "NOT NULL, CHECK > 0"
        decimal unit_price "NOT NULL, decimal(10,2)"
    }

    PRODUCT {
        bigint id PK "PRIMARY KEY"
        bigint category_id FK "REFERENCES category(id)"
        varchar name "NOT NULL, indexed, varchar(255)"
        varchar description "varchar(500)"
        decimal price "NOT NULL, decimal(10,2)"
        int stock "DEFAULT 0"
    }

    CATEGORY {
        bigint id PK "PRIMARY KEY"
        varchar name UK "UNIQUE, varchar(100)"
    }

    PAYMENT {
        bigint id PK "PRIMARY KEY"
        bigint order_id FK "UNIQUE REFERENCES order(id)"
        decimal amount "NOT NULL, decimal(10,2)"
        varchar method "NOT NULL, varchar(50)"
        varchar status "NOT NULL, varchar(20)"
        timestamp paid_at
    }
```

### 4. Business Logic Flowchart

**Purpose**: Document algorithm flow from request to response

```mermaid
flowchart TB
    Start([HTTP Request]) --> Validate{"Valid
    Input?"}
    Validate -->|No| Error400["Return 400
    Bad Request"]
    Validate -->|Yes| Auth{Authenticated?}

    Auth -->|No| Error401["Return 401
    Unauthorized"]
    Auth -->|Yes| Authz{Authorized?}

    Authz -->|No| Error403["Return 403
    Forbidden"]
    Authz -->|Yes| ParseMode{"Parse
    Search Mode"}

    ParseMode -->|Email| EmailQuery["Query by Email
    idx_users_email"]
    ParseMode -->|Name| NameQuery["Query by Name
    idx_users_name"]
    ParseMode -->|Fuzzy| FuzzyQuery["Fuzzy Search
    idx_users_name_trgm"]

    EmailQuery --> CheckCache{In Cache?}
    NameQuery --> CheckCache
    FuzzyQuery --> CheckCache

    CheckCache -->|Yes| CacheHit[Return from Cache]
    CheckCache -->|No| DBQuery[Execute DB Query]

    DBQuery --> Results{"Results
    Found?"}
    Results -->|No| Empty["Return Empty List
    200 OK"]
    Results -->|Yes| Transform[Transform to DTO]

    Transform --> UpdateCache[Update Cache]
    UpdateCache --> Paginate[Apply Pagination]
    Paginate --> Response["Return 200 OK
    + Results"]

    CacheHit --> Paginate

    style Start fill:#e1f5ff
    style Response fill:#c8e6c9
    style Empty fill:#fff9c4
    style Error400 fill:#ffcdd2
    style Error401 fill:#ffcdd2
    style Error403 fill:#ffcdd2
```

### 5. Sequence Diagram (Main Flow)

**Purpose**: Show detailed interaction through all layers

```mermaid
sequenceDiagram
    actor User
    participant Controller as UserController
    participant Service as UserService
    participant Repository as UserRepository
    participant Cache as Redis Cache
    participant DB as PostgreSQL

    User->>Controller: GET /api/v1/users/{id}
    activate Controller

    Controller->>Controller: Validate path variable
    Controller->>Service: findById(id)
    activate Service

    Service->>Cache: get("user:" + id)
    activate Cache
    Cache-->>Service: null (cache miss)
    deactivate Cache

    Service->>Repository: findById(id)
    activate Repository

    Repository->>DB: SELECT * FROM users WHERE id = ?
    activate DB
    DB-->>Repository: User row
    deactivate DB

    Repository-->>Service: Optional<User>
    deactivate Repository

    Service->>Service: Transform to UserDTO
    Service->>Cache: set("user:" + id, userDTO, 300s)
    activate Cache
    Cache-->>Service: OK
    deactivate Cache

    Service-->>Controller: UserDTO
    deactivate Service

    Controller-->>User: 200 OK + UserDTO
    deactivate Controller
```

### 6. Sequence Diagram (Inter-Service Call)

**Purpose**: Show service-to-service communication with resilience

```mermaid
sequenceDiagram
    participant Gateway
    participant OrderService
    participant UserService
    participant ProductService
    participant CircuitBreaker

    Gateway->>OrderService: POST /api/v1/orders
    activate OrderService

    OrderService->>CircuitBreaker: Check User Service
    activate CircuitBreaker

    alt Circuit Open
        CircuitBreaker-->>OrderService: Fallback: Use cached user
        OrderService->>OrderService: Get user from cache
    else Circuit Closed
        CircuitBreaker->>UserService: GET /api/v1/users/{id}
        activate UserService
        UserService-->>CircuitBreaker: 200 OK + User
        deactivate UserService
        CircuitBreaker-->>OrderService: User data
    end
    deactivate CircuitBreaker

    OrderService->>ProductService: GET /api/v1/products/{id}
    activate ProductService
    ProductService-->>OrderService: 200 OK + Product
    deactivate ProductService

    OrderService->>OrderService: Calculate total
    OrderService->>OrderService: Save order to DB

    OrderService-->>Gateway: 201 Created + Order
    deactivate OrderService
```

### 7. RBAC Matrix

**Purpose**: Document role-based permissions

```mermaid
graph TB
    subgraph Roles
        Admin[ROLE_ADMIN]
        Manager[ROLE_MANAGER]
        User[ROLE_USER]
    end

    subgraph Resources
        Users[User Management]
        Orders[Order Management]
        Products[Product Management]
        Reports[Reports & Analytics]
        System[System Config]
    end

    Admin -->|Full Access| Users
    Admin -->|Full Access| Orders
    Admin -->|Full Access| Products
    Admin -->|Full Access| Reports
    Admin -->|Full Access| System

    Manager -->|Read Only| Users
    Manager -->|Full Access| Orders
    Manager -->|Full Access| Products
    Manager -->|Full Access| Reports

    User -->|Own Data| Users
    User -->|Own Orders| Orders
    User -->|Read Only| Products

    style Admin fill:#f8cecc,stroke:#b85450
    style Manager fill:#fff2cc,stroke:#d6b656
    style User fill:#d5e8d4,stroke:#82b366
```

### 8. State Diagram (Lifecycle)

**Purpose**: Document entity state transitions

```mermaid
stateDiagram-v2
    [*] --> Draft: Create Order

    Draft --> PendingPayment: Submit Order
    Draft --> Cancelled: Cancel

    PendingPayment --> Paid: Payment Success
    PendingPayment --> Failed: Payment Failed
    PendingPayment --> Cancelled: Timeout

    Paid --> Processing: Start Processing
    Processing --> Shipped: Ship Order
    Processing --> Failed: Processing Error

    Shipped --> Delivered: Delivery Complete
    Shipped --> Returned: Customer Return

    Delivered --> [*]
    Cancelled --> [*]
    Failed --> [*]
    Returned --> Refunded
    Refunded --> [*]

    note right of PendingPayment
        Payment gateway integration
        15 min timeout
    end note

    note right of Shipped
        Tracking number generated
        Customer notified
    end note
```

### 9. Database Index Decision Tree

**Purpose**: Show which index is used for each query type

```mermaid
graph TD
    Start{Query Type?}

    Start -->|Exact Match| ExactMatch{Column Type?}
    Start -->|Range Query| RangeQuery[B-tree Index]
    Start -->|Full-Text| FTSQuery{Strategy?}
    Start -->|Fuzzy Match| FuzzyQuery[GIN Trigram Index]

    ExactMatch -->|Primary Key| PKIndex[B-tree PK Index]
    ExactMatch -->|Unique Column| UniqueIndex[B-tree Unique Index]
    ExactMatch -->|Foreign Key| FKIndex[B-tree FK Index]
    ExactMatch -->|Regular Column| RegularIndex[B-tree Index]

    FTSQuery -->|English| GINFTSIndex[GIN tsvector Index]
    FTSQuery -->|Multi-language| GiSTFTSIndex[GiST Index]

    RangeQuery --> CheckComposite{Composite<br/>Query?}
    CheckComposite -->|Yes| CompositeIndex[Composite B-tree Index]
    CheckComposite -->|No| SingleIndex[Single Column B-tree]

    PKIndex --> Explain[Check with EXPLAIN]
    UniqueIndex --> Explain
    FKIndex --> Explain
    RegularIndex --> Explain
    GINFTSIndex --> Explain
    GiSTFTSIndex --> Explain
    FuzzyQuery --> Explain
    CompositeIndex --> Explain
    SingleIndex --> Explain

    Explain --> Result[Index Scan vs<br/>Sequential Scan]

    style Start fill:#e1f5ff
    style Explain fill:#fff9c4
    style Result fill:#c8e6c9
```

### 10. Configuration Profile Diagram

**Purpose**: Show how profiles change application behavior

```mermaid
graph LR
    subgraph dev[Development Profile]
        DevDB[(H2 In-Memory)]
        DevCache[No Cache]
        DevLog[DEBUG Logging]
        DevSecurity[Disabled CSRF]
    end

    subgraph staging[Staging Profile]
        StagingDB[(PostgreSQL Shared)]
        StagingCache[Redis Single]
        StagingLog[INFO Logging]
        StagingSecurity[Full Security]
    end

    subgraph prod[Production Profile]
        ProdDB[(PostgreSQL Cluster)]
        ProdCache[Redis Cluster]
        ProdLog[WARN Logging]
        ProdSecurity[Full Security + Rate Limiting]
    end

    App[Spring Boot App] -->|dev| dev
    App -->|staging| staging
    App -->|prod| prod

    style dev fill:#d5e8d4,stroke:#82b366
    style staging fill:#fff2cc,stroke:#d6b656
    style prod fill:#f8cecc,stroke:#b85450
```

## Diagram Best Practices

### Syntax Rules

1. **Flowcharts**: Use quotes for node text and edge labels
   ```
   A["Node Text"] -->|"Edge Label"| B["Another Node"]
   ```

2. **Class diagrams**: No quotes around class names
   ```
   class ClassName {
       +method() ReturnType
   }
   ```

3. **ER diagrams**: No quotes around entity names; quotes on relationships
   ```
   ENTITY_A ||--o{ ENTITY_B : "relationship"
   ```

4. **Sequence diagrams**: No quotes for participant names
   ```
   participant ServiceName
   ServiceName->>OtherService: methodCall()
   ```

### Styling

```mermaid
graph TB
    A[Normal Node]
    B[Highlighted Node]
    C[Success Node]
    D[Error Node]

    style B fill:#e1f5ff,stroke:#0066cc,stroke-width:3px
    style C fill:#c8e6c9,stroke:#2e7d32,stroke-width:2px
    style D fill:#ffcdd2,stroke:#c62828,stroke-width:2px
```

### Annotations

Add notes to diagrams for important context:

```mermaid
graph TB
    A[Process A] --> B[Process B]

    note1[Important: This runs async]
    note2[Rate limit: 100 req/min]

    A -.-> note1
    B -.-> note2
```

## Tips

1. **Keep diagrams focused** — one concept per diagram
2. **Use subgraphs** for grouping related components
3. **Add file references** in node labels where possible
4. **Use consistent styling** across all diagrams
5. **Include legends** for complex diagrams
6. **Test diagrams** — ensure they render correctly
7. **Add notes** for important implementation details
8. **Use line styles** — solid for primary flow, dashed for secondary
9. **Include error paths** in flowcharts
10. **Show retry/fallback** patterns in sequence diagrams

# Database Schema Mapping Guide

## Overview

This guide provides techniques for extracting database schema information from JPA entities and migration scripts.

## Schema Discovery

### Find Migration Scripts

```bash
# Flyway migrations
find . -name "V*.sql" -type f

# Liquibase changelogs
find . -name "db.changelog*.xml" -type f
find . -name "*.sql" -path "*/db/changelog/*"
```

### Find JPA Entities

```bash
# Find entity definitions
rg "@Entity|@Table" --include="*.java" -A 10

# Find column definitions
rg "@Column" --include="*.java" -B 2 -A 2

# Find relationships
rg "@OneToMany|@ManyToOne|@ManyToMany|@OneToOne" --include="*.java" -A 3
```

## Schema Documentation Pattern

### Table Documentation

### Table: `table_name`

**Source**:
- Entity: [`EntityName.java:LINE`](path/to/EntityName.java#LLINE)
- Migration: [`V001__create_table.sql`](path/to/migrations/V001__create_table.sql)

**Schema**: `public` (or schema_name)

**Purpose**: Brief description of what this table stores

**Columns**:

| Column | Type | Nullable | Default | Constraints | Description |
|--------|------|----------|---------|-------------|-------------|
| id | BIGINT | NO | NEXTVAL('seq') | PRIMARY KEY | Unique identifier |
| name | VARCHAR(255) | NO | NULL | NOT NULL, CHECK(length(name) > 0) | Entity name |
| status | VARCHAR(20) | NO | 'ACTIVE' | CHECK(status IN ('ACTIVE','INACTIVE')) | Current status |
| created_at | TIMESTAMP | NO | NOW() | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | YES | NULL | | Last update timestamp |

**Primary Key**:
```sql
PRIMARY KEY (id)
```

**Foreign Keys**:
```sql
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
```

**Indexes**:

| Index Name | Type | Columns | Unique | Partial | Purpose |
|------------|------|---------|--------|---------|---------|
| pk_table_id | B-tree | id | YES | NO | Primary key |
| idx_table_name | B-tree | name | NO | NO | Name lookups |
| idx_table_status_created | B-tree | status, created_at | NO | WHERE status='ACTIVE' | Active records query |
| idx_table_name_gin_trgm | GIN | name gin_trgm_ops | NO | NO | Fuzzy name search |

**Constraints**:
```sql
CHECK (status IN ('ACTIVE', 'INACTIVE', 'DELETED'))
CHECK (created_at <= updated_at)
UNIQUE (user_id, category_id)
```

### Entity-Relationship Diagram

### Entity Relationships

```mermaid
erDiagram
    USER ||--o{ ORDER : "places"
    ORDER ||--|{ ORDER_ITEM : "contains"
    ORDER ||--o| PAYMENT : "has"
    PRODUCT ||--o{ ORDER_ITEM : "included in"
    CATEGORY ||--o{ PRODUCT : "categorizes"

    USER {
        bigint id PK "PRIMARY KEY"
        varchar email UK "UNIQUE"
        varchar name "Name field"
        timestamp created_at "Created timestamp"
    }

    ORDER {
        bigint id PK "PRIMARY KEY"
        bigint user_id FK "Foreign key to USER"
        varchar status "Order status"
        timestamp created_at "Created timestamp"
    }

    ORDER_ITEM {
        bigint id PK "PRIMARY KEY"
        bigint order_id FK "Foreign key to ORDER"
        bigint product_id FK "Foreign key to PRODUCT"
        int quantity "Item quantity"
        decimal price "Item price"
    }

    PRODUCT {
        bigint id PK "PRIMARY KEY"
        bigint category_id FK "Foreign key to CATEGORY"
        varchar name "Product name"
        decimal price "Product price"
    }

    CATEGORY {
        bigint id PK "PRIMARY KEY"
        varchar name UK "UNIQUE category name"
    }

    PAYMENT {
        bigint id PK "PRIMARY KEY"
        bigint order_id FK "Foreign key to ORDER"
        decimal amount "Payment amount"
        varchar method "Payment method"
    }
```

## Extracting Schema from JPA Entities

### Basic Entity Mapping

#### JPA Entity → Database Table

**Entity**:
```java
@Entity
@Table(name = "users", schema = "public")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "user_seq")
    @SequenceGenerator(name = "user_seq", sequenceName = "users_id_seq", allocationSize = 1)
    private Long id;

    @Column(name = "email", unique = true, nullable = false, length = 255)
    private String email;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, columnDefinition = "VARCHAR(20) DEFAULT 'ACTIVE'")
    private UserStatus status;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
```

**Mapped Table**:
```sql
CREATE TABLE public.users (
    id BIGINT PRIMARY KEY DEFAULT NEXTVAL('users_id_seq'),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP
);

CREATE SEQUENCE users_id_seq START 1 INCREMENT 1;
```

### Relationship Mappings

#### One-to-Many

**JPA Entity**:
```java
@Entity
@Table(name = "orders")
public class Order {
    @Id
    private Long id;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();
}

@Entity
@Table(name = "order_items")
public class OrderItem {
    @Id
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;
}
```

**Database Schema**:
```sql
CREATE TABLE orders (
    id BIGINT PRIMARY KEY
);

CREATE TABLE order_items (
    id BIGINT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
```

**Cascade Behavior**:
- `CascadeType.ALL` — persist, merge, remove, refresh, detach
- `orphanRemoval = true` — delete items when removed from collection
- `ON DELETE CASCADE` — database-level cascading delete

#### Many-to-Many

**JPA Entity**:
```java
@Entity
@Table(name = "students")
public class Student {
    @Id
    private Long id;

    @ManyToMany
    @JoinTable(
        name = "student_course",
        joinColumns = @JoinColumn(name = "student_id"),
        inverseJoinColumns = @JoinColumn(name = "course_id")
    )
    private Set<Course> courses = new HashSet<>();
}

@Entity
@Table(name = "courses")
public class Course {
    @Id
    private Long id;

    @ManyToMany(mappedBy = "courses")
    private Set<Student> students = new HashSet<>();
}
```

**Database Schema**:
```sql
CREATE TABLE students (
    id BIGINT PRIMARY KEY
);

CREATE TABLE courses (
    id BIGINT PRIMARY KEY
);

CREATE TABLE student_course (
    student_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    PRIMARY KEY (student_id, course_id),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE INDEX idx_student_course_course_id ON student_course(course_id);
```

## Index Documentation

### Index Types and Usage

### Index Inventory

#### B-tree Indexes (Default)

**Purpose**: Equality and range queries on ordered data

**Best For**:
- Primary keys
- Foreign keys
- Exact matches (`WHERE column = value`)
- Range queries (`WHERE column > value`)
- Sorting (`ORDER BY column`)

**Examples**:
```sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_orders_user_id_status ON orders(user_id, status);
```

#### GIN Indexes (Generalized Inverted Index)

**Purpose**: Full-text search and complex data types

**Best For**:
- Full-text search (`to_tsvector`, `@@`)
- Trigram similarity (`pg_trgm`, `%` operator)
- JSONB queries
- Array containment

**Examples**:
```sql
-- Full-text search
CREATE INDEX idx_products_fts ON products
USING GIN (to_tsvector('english', name || ' ' || description));

-- Trigram fuzzy search
CREATE INDEX idx_products_name_trgm ON products
USING GIN (name gin_trgm_ops);

-- JSONB
CREATE INDEX idx_metadata_gin ON products USING GIN (metadata jsonb_path_ops);
```

#### GiST Indexes (Generalized Search Tree)

**Purpose**: Geometric and full-text search

**Best For**:
- Full-text search (alternative to GIN)
- Geometric data types (PostGIS)
- Range types

**Examples**:
```sql
CREATE INDEX idx_products_fts_gist ON products
USING GIST (to_tsvector('english', name || ' ' || description));
```

#### Partial Indexes

**Purpose**: Index subset of rows

**Best For**:
- Commonly filtered queries
- Status-based queries

**Examples**:
```sql
-- Index only active users
CREATE INDEX idx_users_active_email ON users(email)
WHERE status = 'ACTIVE';

-- Index only recent orders
CREATE INDEX idx_orders_recent ON orders(created_at)
WHERE created_at > NOW() - INTERVAL '90 days';
```

#### Covering Indexes

**Purpose**: Index includes all columns needed by query (index-only scan)

**Best For**:
- Queries that select specific columns
- Avoiding table lookups

**Examples**:
```sql
-- Covers: WHERE user_id = ? ORDER BY created_at
CREATE INDEX idx_orders_user_created_status ON orders(user_id, created_at)
INCLUDE (status, total_amount);
```

## Advanced Schema Patterns

### JSONB Columns

### JSONB Storage

**Entity Field**:
```java
@Entity
public class Product {
    @Type(JsonBinaryType.class)
    @Column(name = "metadata", columnDefinition = "jsonb")
    private Map<String, Object> metadata;
}
```

**Database Column**:
```sql
CREATE TABLE products (
    id BIGINT PRIMARY KEY,
    metadata JSONB
);

-- Index for JSONB queries
CREATE INDEX idx_products_metadata_gin ON products USING GIN (metadata);
```

**Query Patterns**:
```java
// Repository method
@Query(value = "SELECT * FROM products WHERE metadata @> :filter::jsonb", nativeQuery = true)
List<Product> findByMetadata(@Param("filter") String filter);
```

**Example Usage**:
```java
// Query for products with {"color": "red"}
List<Product> products = repository.findByMetadata("{\"color\": \"red\"}");
```

### Composite Keys

### Composite Primary Key

**Entity**:
```java
@Entity
@Table(name = "order_items")
@IdClass(OrderItemId.class)
public class OrderItem {
    @Id
    private Long orderId;

    @Id
    private Long productId;

    private Integer quantity;
}

public class OrderItemId implements Serializable {
    private Long orderId;
    private Long productId;
}
```

**Database Schema**:
```sql
CREATE TABLE order_items (
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INTEGER NOT NULL,
    PRIMARY KEY (order_id, product_id),
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);
```

## Migration Script Analysis

### Flyway Migration

### Migration: V001__create_users_table.sql

**File**: [`V001__create_users_table.sql`](path/to/V001__create_users_table.sql)

**Applied**: 2024-01-15 (check `flyway_schema_history` table)

**Changes**:
```sql
CREATE SEQUENCE users_id_seq START 1 INCREMENT 1;

CREATE TABLE users (
    id BIGINT PRIMARY KEY DEFAULT NEXTVAL('users_id_seq'),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP,
    CONSTRAINT chk_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'DELETED'))
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
```

**Impact**: Creates core users table with email-based authentication

## Tips

1. **Always document index types** — B-tree, GIN, GiST, partial, covering
2. **Include index purpose** — which queries benefit from each index
3. **Document foreign key cascade behavior** — ON DELETE CASCADE vs SET NULL
4. **Map JPA annotations to DDL** — show both sides
5. **Document JSONB structure** — field names, types, common queries
6. **Note migration order** — Flyway version numbers, dependencies
7. **Include ERD diagrams** — visualize relationships
8. **Document constraints** — CHECK, UNIQUE, NOT NULL with business rules

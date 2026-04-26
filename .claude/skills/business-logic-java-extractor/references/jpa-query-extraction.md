# JPA Query Extraction Guide

## Overview

This guide provides techniques for extracting and documenting JPA queries from Spring Data repositories.

## Query Discovery

### Find @Query Annotations

```bash
# Find all custom queries
rg "@Query" --include="*.java" -A 5

# Find native SQL queries
rg "@Query.*nativeQuery.*=.*true" --include="*.java" -A 5

# Find JPQL queries
rg "@Query.*\"SELECT" --include="*.java" -A 3
```

### Find Spring Data Method Names

```bash
# Find derived query methods
rg "findBy|findAllBy|existsBy|countBy|deleteBy" --include="*Repository.java" -A 1
```

### Find Specifications

```bash
# Find JpaSpecificationExecutor usage
rg "Specification<|CriteriaBuilder|Predicate" --include="*.java" -A 5
```

## Documentation Patterns

### Static @Query (JPQL)

```markdown
#### Query: [QueryName]

**File**: [`Repository.java:LINE`](path/to/Repository.java#LLINE)

**Type**: JPQL

**Method Signature**:
```java
@Query("SELECT u FROM User u WHERE u.email = :email")
Optional<User> findByEmail(@Param("email") String email);
```

**Generated SQL** (approximate):
```sql
SELECT u.id, u.email, u.name
FROM users u
WHERE u.email = ?
```

**Index Used**: `idx_users_email` (B-tree)

**Parameters**:
- `email` (String, required) — User email address

**Returns**: Optional<User>

**Performance Notes**:
- Uses index scan on email (unique index)
- Expected cost: ~5 rows examined
```

### Static @Query (Native SQL)

```markdown
#### Query: [QueryName]

**File**: [`Repository.java:LINE`](path/to/Repository.java#LLINE)

**Type**: Native SQL

**Method Signature**:
```java
@Query(value = "SELECT * FROM users WHERE name ILIKE :pattern", nativeQuery = true)
List<User> searchByNamePattern(@Param("pattern") String pattern);
```

**SQL**:
```sql
SELECT *
FROM users
WHERE name ILIKE :pattern
```

**Index Used**: `idx_users_name_gin_trgm` (GIN trigram) for fuzzy matching

**Parameters**:
- `pattern` (String, required) — Search pattern (e.g., "%john%")

**Returns**: List<User>

**Performance Notes**:
- Uses GIN trigram index for ILIKE with wildcards
- Expected cost: ~50ms for 10k rows
- Consider pagination for large result sets
```

### Derived Query Methods

```markdown
#### Query: [MethodName]

**File**: [`Repository.java:LINE`](path/to/Repository.java#LLINE)

**Type**: Spring Data Derived Query

**Method Signature**:
```java
List<User> findByLastNameAndStatusOrderByCreatedAtDesc(
    String lastName,
    UserStatus status
);
```

**Generated JPQL**:
```
SELECT u FROM User u
WHERE u.lastName = ?1 AND u.status = ?2
ORDER BY u.createdAt DESC
```

**Generated SQL** (approximate):
```sql
SELECT * FROM users
WHERE last_name = ? AND status = ?
ORDER BY created_at DESC
```

**Index Used**: `idx_users_lastname_status_created` (composite index)

**Parameters**:
- `lastName` (String) — User last name
- `status` (UserStatus enum) — Active/Inactive status

**Returns**: List<User>

**Performance Notes**:
- Composite index covers all WHERE and ORDER BY columns
- Efficient index-only scan
```

### JpaSpecificationExecutor

```markdown
#### Query: [DynamicQuery]

**File**: [`Specification.java:LINE`](path/to/Specification.java#LLINE)

**Type**: JPA Criteria API / Specification

**Specification Builder**:
```java
public class UserSpecifications {
    public static Specification<User> hasName(String name) {
        return (root, query, cb) ->
            cb.equal(root.get("name"), name);
    }

    public static Specification<User> hasStatus(UserStatus status) {
        return (root, query, cb) ->
            cb.equal(root.get("status"), status);
    }
}
```

**Usage**:
```java
Specification<User> spec = Specification
    .where(UserSpecifications.hasName(name))
    .and(UserSpecifications.hasStatus(status));

List<User> users = userRepository.findAll(spec);
```

**Generated SQL** (dynamic):
```sql
SELECT * FROM users
WHERE name = ?
  AND status = ?
```

**Index Strategy**: Dynamic — depends on query composition
- Single field: Uses single-column index
- Multiple fields: Uses composite index if available

**Performance Notes**:
- Flexible but harder to optimize
- Ensure composite indexes exist for common combinations
- Monitor slow query log for missing indexes
```

### Pagination Queries

```markdown
#### Query: [PaginatedQuery]

**Type**: Paginated Query

**Method Signature**:
```java
@Query("SELECT u FROM User u WHERE u.active = true")
Page<User> findActiveUsers(Pageable pageable);
```

**Generated SQL** (PostgreSQL):
```sql
-- Main query
SELECT * FROM users WHERE active = true
ORDER BY name ASC
LIMIT 20 OFFSET 0

-- Count query (automatic)
SELECT COUNT(*) FROM users WHERE active = true
```

**Pagination Config**:
- Default page size: 20
- Default sort: name ASC
- Max page size: 100 (enforced in controller)

**Performance Notes**:
- Count query runs on every page request
- For large datasets, consider cursor-based pagination
- Ensure ORDER BY columns are indexed
```

### Native Query with Pagination

```markdown
#### Query: [NativePaginatedQuery]

**Type**: Native SQL with Pagination

**Method Signature**:
```java
@Query(
    value = "SELECT * FROM users WHERE active = true",
    countQuery = "SELECT COUNT(*) FROM users WHERE active = true",
    nativeQuery = true
)
Page<User> findActiveUsers(Pageable pageable);
```

**Note**: `countQuery` is **required** for native queries with pagination.

**Generated SQL**:
```sql
-- Main query (PostgreSQL)
SELECT * FROM users WHERE active = true
ORDER BY name ASC
LIMIT 20 OFFSET 0

-- Count query
SELECT COUNT(*) FROM users WHERE active = true
```
```

## Query Performance Analysis

### EXPLAIN Plan Documentation

```markdown
#### Query Performance: [QueryName]

**EXPLAIN ANALYZE**:
```
Seq Scan on users  (cost=0.00..180.00 rows=5000 width=256)
  Filter: (active = true)
  Rows Removed by Filter: 3000
Planning Time: 0.123 ms
Execution Time: 12.456 ms
```

**Index Recommendation**: Create index on `active` column
```sql
CREATE INDEX idx_users_active ON users(active);
```

**After Index**:
```
Index Scan using idx_users_active on users  (cost=0.42..85.43 rows=5000 width=256)
  Index Cond: (active = true)
Planning Time: 0.098 ms
Execution Time: 2.345 ms
```

**Performance Improvement**: 5.3x faster (12.5ms → 2.3ms)
```

## Common Query Patterns

### Full-Text Search (PostgreSQL)

```markdown
#### Full-Text Search Implementation

**Repository Method**:
```java
@Query(value = """
    SELECT * FROM products
    WHERE to_tsvector('english', name || ' ' || description)
          @@ plainto_tsquery('english', :query)
    ORDER BY ts_rank(to_tsvector('english', name || ' ' || description),
                     plainto_tsquery('english', :query)) DESC
    """, nativeQuery = true)
List<Product> fullTextSearch(@Param("query") String query);
```

**Index Required**:
```sql
CREATE INDEX idx_products_fts ON products
USING GIN (to_tsvector('english', name || ' ' || description));
```
```

### Fuzzy Search (pg_trgm)

```markdown
#### Fuzzy Search Implementation

**Repository Method**:
```java
@Query(value = """
    SELECT *, similarity(name, :term) AS score
    FROM products
    WHERE name % :term
    ORDER BY score DESC
    LIMIT 10
    """, nativeQuery = true)
List<Product> fuzzySearch(@Param("term") String term);
```

**Index Required**:
```sql
CREATE INDEX idx_products_name_gin_trgm ON products
USING GIN (name gin_trgm_ops);
```

**Extension Required**:
```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
```
```

## N+1 Query Prevention

### Problem: Lazy Loading

```markdown
#### N+1 Query Risk

**Problematic Code**:
```java
List<Order> orders = orderRepository.findAll();
for (Order order : orders) {
    // Triggers N queries for order items
    order.getItems().size();
}
```

**Problem**: 1 query for orders + N queries for items = N+1 queries
```

### Solution 1: JOIN FETCH

```markdown
#### Solution: JOIN FETCH

**Repository Method**:
```java
@Query("SELECT o FROM Order o JOIN FETCH o.items WHERE o.id = :id")
Optional<Order> findByIdWithItems(@Param("id") Long id);
```

**Result**: Single query fetches both orders and items
```

### Solution 2: @EntityGraph

```markdown
#### Solution: @EntityGraph

**Repository Method**:
```java
@EntityGraph(attributePaths = {"items", "customer"})
List<Order> findAll();
```

**Result**: Single query with LEFT OUTER JOIN
```

### Solution 3: @BatchSize

```markdown
#### Solution: @BatchSize

**Entity Annotation**:
```java
@Entity
public class Order {
    @OneToMany(mappedBy = "order")
    @BatchSize(size = 10)
    private List<OrderItem> items;
}
```

**Result**: Fetches items in batches of 10 instead of one-by-one
```

## Tips

1. **Always document the index used** — verify with EXPLAIN
2. **Include performance metrics** — execution time, rows scanned
3. **Document pagination strategy** — LIMIT/OFFSET vs cursor
4. **Note N+1 risks** — document lazy-loaded collections
5. **Specify transaction boundaries** — readOnly=true for queries
6. **Document query parameters** — types, constraints, validation
7. **Include example values** — help understand query behavior

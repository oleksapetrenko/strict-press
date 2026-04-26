# Performance Patterns

## Contents
- [Optimization Strategy](#optimization-strategy)
- [Database Query Optimization](#database-query-optimization)
  - [Indexes](#indexes)
  - [N+1 Query Problem](#n1-query-problem)
  - [Query Optimization](#query-optimization)
- [Pagination](#pagination)
- [Asynchronous I/O](#asynchronous-io)
- [Caching](#caching)
- [Connection Pooling](#connection-pooling)
- [Algorithms & Data Structures](#algorithms--data-structures)
- [Memory Management](#memory-management)
- [Anti-Pattern: Premature Optimization](#anti-pattern-premature-optimization)

---

## Optimization Strategy

**Check:**
- [ ] Evidence of measurement before optimization
- [ ] Profiling used to identify bottlenecks
- [ ] No premature optimization

**Red Flags:**
- Optimization without measurement
- Micro-optimizations in non-critical code
- Complex code for negligible gains

**Rule:** Measure first, optimize second

**Good:**
```
// Profile first
startTimer('operation')
performOperation()
endTimer('operation')

// Or use profiler
start = getCurrentTime()
performOperation()
end = getCurrentTime()
print('Took ' + (end - start) + 'ms')
```

---

## Database Query Optimization

**Indexes**
- [ ] Indexes on frequently queried columns
- [ ] Indexes on foreign keys
- [ ] Composite indexes for multi-column queries

**Red Flags:**
- Missing indexes on WHERE clauses
- Full table scans on large tables
- Slow queries without optimization

**Example:**
```
// Bad: No index on email
SELECT * FROM users WHERE email = 'user@example.com';  // Slow

// Good: Index on email column
CREATE INDEX idx_users_email ON users(email);
```

---

**N+1 Query Problem**
- [ ] No N+1 query patterns
- [ ] Eager loading or batch queries used

**Critical - Common Performance Killer:**

**Bad:**
```
users = database.users.findAll()  // 1 query
for each user in users:
  user.orders = database.orders.findByUserId(user.id)  // N queries
// Total: 1 + N queries
```

**Good:**
```
// Option 1: Eager loading
users = database.users.findAll(include: orders)
// Total: 1 query

// Option 2: Batch query
users = database.users.findAll()
userIds = extract ids from users
orders = database.orders.findByUserIds(userIds)  // 1 query
// Total: 2 queries
```

---

**Query Optimization**
- [ ] SELECT only needed columns
- [ ] Limit/pagination on large result sets

**Bad:**
```
SELECT * FROM users;  // Gets all columns
SELECT * FROM orders;  // Returns all 1M rows
```

**Good:**
```
SELECT id, name, email FROM users;  // Only needed columns
SELECT * FROM orders LIMIT 100 OFFSET 0;  // Paginated
```

---

## Pagination

**Check:**
- [ ] Large datasets paginated
- [ ] Reasonable page sizes

**Red Flags:**
- Returning thousands of rows
- No pagination on lists
- Memory exhaustion from large results

**Good:**
```
function getUsers(page = 1, pageSize = 50) {
  offset = (page - 1) * pageSize
  return database.users.findAll(
    limit: pageSize,
    offset: offset
  )
}
```

---

## Asynchronous I/O

**Check:**
- [ ] Async I/O for non-blocking operations
- [ ] No blocking operations in request handlers

**Red Flags:**
- Synchronous file operations
- Blocking network calls
- Synchronous crypto operations

**Bad:**
```
data = filesystem.readFileSync('/large-file.txt')  // Blocks thread
```

**Good:**
```
data = filesystem.readFileAsync('/large-file.txt')  // Non-blocking
```

---

## Caching

**Check:**
- [ ] Caching implemented where appropriate
- [ ] Cache invalidation strategy exists

**Red Flags:**
- No caching for expensive operations
- Repeated expensive calculations
- No cache invalidation

**Example:**
```
// Bad: Expensive operation on every request
GET /stats:
  stats = calculateExpensiveStats()  // Slow
  return stats

// Good: Cache expensive operation
cache = new Cache()

GET /stats:
  if cache.has('stats'):
    return cache.get('stats')

  stats = calculateExpensiveStats()
  cache.set('stats', stats, ttl: 60000)  // Invalidate after 1min

  return stats
```

**Multi-Level Caching:**
- Memory cache (fastest, limited size)
- Redis/Memcached (fast, shared)
- CDN (static content)

---

## Connection Pooling

**Check:**
- [ ] Connection pooling for databases
- [ ] Connection pooling for external services

**Red Flags:**
- New connection for each request
- Connection exhaustion
- Slow connection establishment

**Bad:**
```
function getUser(id) {
  db = connectToDatabase()  // New connection every call
  user = db.users.find(id)
  db.close()
  return user
}
```

**Good:**
```
// Initialize pool once
pool = createConnectionPool(
  min: 2,
  max: 10
)

function getUser(id) {
  connection = pool.acquire()
  try:
    return connection.users.find(id)
  finally:
    pool.release(connection)
}
```

---

## Algorithms & Data Structures

**Check:**
- [ ] Appropriate data structures for use case
- [ ] Efficient algorithms chosen

**Red Flags:**
- O(n²) where O(n) possible
- Linear search where hash lookup available
- Inefficient sorting

**Examples:**

**Bad - O(n²):**
```
function hasDuplicates(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] === arr[j]) return true;
    }
  }
  return false;
}
```

**Good - O(n):**
```
function hasDuplicates(arr) {
  const seen = new Set();
  for (const item of arr) {
    if (seen.has(item)) return true;
    seen.add(item);
  }
  return false;
}
```

---

## Memory Management

**Check:**
- [ ] No memory leaks
- [ ] Large objects/arrays handled efficiently
- [ ] Streams used for large data

**Red Flags:**
- Loading entire files into memory
- Unbounded arrays/caches
- Event listeners not removed

**Bad:**
```
// Loads entire file into memory
content = filesystem.readFile('huge-file.log')
```

**Good:**
```
// Streams large file
stream = filesystem.createReadStream('huge-file.log')
stream.onData(chunk => process(chunk))
```

---

## Anti-Pattern: Premature Optimization

**Don't optimize:**
- Before measuring
- Micro-optimizations in non-critical code
- At the cost of readability

**Optimize:**
- After profiling identifies bottleneck
- Critical paths (hot code)
- When performance issues are real

**Remember:** Premature optimization is the root of all evil.

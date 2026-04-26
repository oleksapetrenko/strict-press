# Performance Optimization Best Practices

Language-agnostic principles for building fast, scalable backend systems.

## Table of Contents

1. [Performance Fundamentals](#performance-fundamentals)
2. [Database Optimization](#database-optimization)
3. [Caching Strategies](#caching-strategies)
4. [API Performance](#api-performance)
5. [Async and Concurrency](#async-and-concurrency)

## Performance Fundamentals

### Performance Metrics

**Key metrics to track:**

```
Response Time:
- P50 (median): 50% of requests faster than this
- P95: 95% of requests faster than this
- P99: 99% of requests faster than this

Throughput:
- Requests per second (RPS)
- Transactions per second (TPS)

Resource Utilization:
- CPU usage (%)
- Memory usage (%)
- Disk I/O
- Network bandwidth

Error Rate:
- Percentage of failed requests
- Types of errors
```

### Performance Targets

**Set realistic goals:**

```
Web APIs:
- P50 < 100ms
- P95 < 500ms
- P99 < 1000ms

Database Queries:
- Simple queries < 10ms
- Complex queries < 100ms
- Reports < 1s

External API Calls:
- Set appropriate timeouts (3-10s)
- Implement retries
- Use circuit breakers
```

### Measurement Tools

**Profile before optimizing:**

```
Application Profiling:
- CPU profilers
- Memory profilers
- Request tracing
- APM tools

Database Profiling:
- Query EXPLAIN
- Slow query logs
- Database monitoring

Load Testing:
- Apache JMeter
- Artillery
- k6
- Gatling
```

## Database Optimization

### Query Optimization

**Write efficient queries:**

```sql
-- Bad: N+1 query problem
-- Fetches user, then separate query for each post
SELECT * FROM users WHERE id = 1;
SELECT * FROM posts WHERE user_id = 1;  -- Repeated N times

-- Good: Single join query
SELECT u.*, p.*
FROM users u
LEFT JOIN posts p ON p.user_id = u.id
WHERE u.id = 1;
```

**Use SELECT wisely:**
```sql
-- Bad: Fetching all columns
SELECT * FROM users WHERE id = 1;

-- Good: Only fetch needed columns
SELECT id, email, name FROM users WHERE id = 1;
```

**Limit result sets:**
```sql
-- Always paginate large results
SELECT * FROM posts
ORDER BY created_at DESC
LIMIT 20 OFFSET 0;
```

### Indexes

**Add indexes for frequent queries:**

```sql
-- Single column index
CREATE INDEX idx_users_email ON users(email);

-- Composite index (order matters!)
CREATE INDEX idx_posts_user_date ON posts(user_id, created_at DESC);

-- Partial index (smaller, faster)
CREATE INDEX idx_active_users ON users(email)
WHERE is_active = true;

-- Covering index (includes all columns needed)
CREATE INDEX idx_user_search ON users(email)
INCLUDE (name, created_at);
```

**Index best practices:**
```
✓ Index foreign keys
✓ Index columns used in WHERE clauses
✓ Index columns used in JOIN conditions
✓ Index columns used in ORDER BY
✓ Use composite indexes for multiple columns
✗ Don't over-index (slows writes)
✗ Don't index low-cardinality columns
✗ Don't index small tables
```

### Connection Pooling

**Reuse database connections:**

```
Configuration:
- Pool size: 10-20 connections per instance
- Max idle time: 10 minutes
- Connection timeout: 30 seconds
- Idle connections: Keep some ready

Benefits:
- Faster requests (no connection overhead)
- Better resource utilization
- Handles traffic spikes
```

### Query Caching

**Cache query results:**

```
Strategies:
- Application-level caching (Redis, Memcached)
- Database query cache (MySQL)
- Materialized views (PostgreSQL)
- Read replicas for read-heavy workloads
```

### Database Scaling

**Scale database as needed:**

```
Vertical Scaling:
- Increase CPU, RAM, disk
- Simpler, but has limits
- Good for moderate growth

Horizontal Scaling:
- Read replicas (scale reads)
- Sharding (split data across servers)
- More complex, infinite scale

Database-Specific:
- PostgreSQL: Streaming replication
- MongoDB: Sharding
- MySQL: Replication, ProxySQL
```

## Caching Strategies

### Cache Layers

**Implement multi-level caching:**

```
1. Application Cache (In-Memory)
   - Cache hot data in application memory
   - Fastest, but limited by RAM
   - Lost on restart

2. Distributed Cache (Redis, Memcached)
   - Shared across instances
   - Fast network access
   - Survives restarts

3. CDN (Content Delivery Network)
   - Cache static assets
   - Edge locations
   - Reduce origin load

4. Database Query Cache
   - Built-in to database
   - Automatic invalidation
   - Limited scope
```

### Cache-Aside Pattern

**Most common caching pattern:**

```javascript
async function getUser(userId) {
  // 1. Check cache
  const cached = await cache.get(`user:${userId}`)
  if (cached) {
    return JSON.parse(cached)
  }

  // 2. Cache miss - fetch from database
  const user = await database.users.findById(userId)

  // 3. Store in cache
  await cache.set(
    `user:${userId}`,
    JSON.stringify(user),
    { ttl: 300 } // 5 minutes
  )

  return user
}
```

### Cache Invalidation

**Handle stale data:**

```
Strategies:

1. TTL (Time To Live)
   - Set expiration time
   - Simple, but may serve stale data
   - Good for data that changes infrequently

2. Write-Through
   - Update cache when updating database
   - Always consistent
   - Extra write overhead

3. Event-Based Invalidation
   - Invalidate on specific events
   - More precise
   - Requires event system

4. Cache Tagging
   - Tag related cache entries
   - Invalidate by tag
   - Flexible invalidation
```

**Example invalidation:**
```javascript
async function updateUser(userId, updates) {
  // Update database
  const user = await database.users.update(userId, updates)

  // Invalidate cache
  await cache.delete(`user:${userId}`)

  // Or update cache
  await cache.set(`user:${userId}`, JSON.stringify(user), { ttl: 300 })

  return user
}
```

### What to Cache

**Cache strategically:**

```
✓ Database query results
✓ API responses (especially external APIs)
✓ Session data
✓ Computed values (expensive calculations)
✓ Static content
✓ User preferences
✓ Configuration

✗ Frequently changing data
✗ User-specific sensitive data (or use short TTL)
✗ Data that must be real-time
```

### Cache Keys

**Design good cache keys:**

```javascript
// Good - specific and versioned
cache.set('user:123:v2', user)
cache.set('posts:user:123:page:1', posts)
cache.set('stats:daily:2024-01-15', stats)

// Bad - too generic
cache.set('user', user)
cache.set('data', data)
```

## API Performance

### Response Compression

**Compress API responses:**

```http
Accept-Encoding: gzip, deflate
Content-Encoding: gzip

Compression reduces:
- Network transfer size (70-90%)
- Response time
- Bandwidth costs

Apply to:
- JSON responses
- HTML
- Text data

Don't compress:
- Already compressed (images, videos)
- Very small responses (<1KB)
```

### Pagination

**Always paginate large datasets:**

```
Cursor-based (recommended):
GET /api/posts?cursor=eyJpZCI6MTIzfQ&limit=20

Advantages:
- Consistent results
- Better performance with large offsets
- No skipped/duplicate items

Offset-based:
GET /api/posts?page=2&limit=20

Advantages:
- Simple
- Can jump to any page

Disadvantages:
- Slow with large offsets
- Inconsistent with concurrent changes
```

### Field Selection

**Let clients request specific fields:**

```
GET /api/users?fields=id,name,email

Response includes only requested fields:
{
  "data": [
    { "id": "1", "name": "User 1", "email": "user1@example.com" },
    { "id": "2", "name": "User 2", "email": "user2@example.com" }
  ]
}

Benefits:
- Smaller responses
- Faster serialization
- Reduced bandwidth
```

### Batch Operations

**Allow multiple operations in one request:**

```
// Bad: N separate requests
POST /api/users/1/follow
POST /api/users/2/follow
POST /api/users/3/follow

// Good: Single batch request
POST /api/users/follow
{
  "userIds": ["1", "2", "3"]
}
```

### Async Operations

**Use async for long-running tasks:**

```
Pattern:
1. Client submits request
2. Server returns job ID immediately (202 Accepted)
3. Client polls for status
4. Server processes in background
5. Client retrieves result when ready

Example:
POST /api/reports/generate
Response: 202 Accepted
{
  "jobId": "abc123",
  "status": "pending",
  "statusUrl": "/api/jobs/abc123"
}

GET /api/jobs/abc123
Response: 200 OK
{
  "jobId": "abc123",
  "status": "completed",
  "resultUrl": "/api/reports/abc123"
}
```

## Async and Concurrency

### Non-Blocking I/O

**Use async for I/O operations:**

```javascript
// Bad: Blocking (synchronous)
function getUsers() {
  const users = fs.readFileSync('/data/users.json')
  const posts = fs.readFileSync('/data/posts.json')
  return { users, posts }
}

// Good: Non-blocking (asynchronous)
async function getUsers() {
  const [users, posts] = await Promise.all([
    fs.promises.readFile('/data/users.json'),
    fs.promises.readFile('/data/posts.json')
  ])
  return { users, posts }
}
```

### Parallel Processing

**Process independent operations concurrently:**

```javascript
// Bad: Sequential
async function getUserData(userId) {
  const user = await getUser(userId)        // 50ms
  const posts = await getPosts(userId)      // 100ms
  const comments = await getComments(userId) // 80ms
  return { user, posts, comments }          // Total: 230ms
}

// Good: Parallel
async function getUserData(userId) {
  const [user, posts, comments] = await Promise.all([
    getUser(userId),        // \
    getPosts(userId),       //  All at once
    getComments(userId)     // /
  ])
  return { user, posts, comments }  // Total: 100ms (slowest operation)
}
```

### Worker Queues

**Offload heavy processing:**

```
Architecture:
API Server → Queue (Redis, RabbitMQ) → Workers

Use cases:
- Email sending
- Image processing
- Report generation
- Data imports
- Video encoding

Benefits:
- Fast API response
- Better resource utilization
- Retry failed jobs
- Scale workers independently
```

### Rate Limiting Implementation

**Protect against abuse:**

```javascript
// Token bucket algorithm (conceptual)
class RateLimiter {
  constructor(tokensPerMinute) {
    this.tokens = tokensPerMinute
    this.capacity = tokensPerMinute
    this.lastRefill = Date.now()
  }

  async checkLimit(userId) {
    this.refill()

    if (this.tokens > 0) {
      this.tokens--
      return true
    }

    return false // Rate limit exceeded
  }

  refill() {
    const now = Date.now()
    const elapsed = (now - this.lastRefill) / 1000
    const tokensToAdd = elapsed * (this.capacity / 60)

    this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd)
    this.lastRefill = now
  }
}
```

## Best Practices Summary

1. **Measure before optimizing** (profile, monitor)
2. **Set performance targets** (P95, P99)
3. **Optimize database queries** (indexes, EXPLAIN)
4. **Use connection pooling**
5. **Implement caching** (multi-level)
6. **Compress responses** (gzip)
7. **Paginate large datasets**
8. **Use async I/O** (non-blocking)
9. **Process operations in parallel** (Promise.all)
10. **Offload heavy work** (worker queues)
11. **Implement rate limiting**
12. **Monitor performance** continuously
13. **Load test** before production
14. **Optimize for the common case**
15. **Avoid premature optimization**
16. **Cache invalidation** strategy
17. **Set appropriate timeouts**

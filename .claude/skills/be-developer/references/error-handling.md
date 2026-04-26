# Error Handling Best Practices

Language-agnostic principles for handling errors gracefully and consistently.

## Table of Contents

1. [Error Types](#error-types)
2. [Error Response Format](#error-response-format)
3. [Exception Handling](#exception-handling)
4. [Logging Errors](#logging-errors)
5. [Client Communication](#client-communication)
6. [Recovery Strategies](#recovery-strategies)

## Error Types

### Operational Errors (Expected)

Errors that are expected as part of normal application operation:

- **Validation errors**: Invalid input data
- **Not found errors**: Resource doesn't exist
- **Authentication errors**: Invalid credentials
- **Authorization errors**: Insufficient permissions
- **Conflict errors**: Duplicate resource, version mismatch
- **Rate limit errors**: Too many requests
- **External service errors**: Third-party API failures
- **Timeout errors**: Operation took too long

**Handle gracefully, return appropriate HTTP status codes**

### Programmer Errors (Unexpected)

Bugs and coding mistakes that shouldn't happen:

- **Type errors**: Wrong data type
- **Null/undefined errors**: Accessing non-existent properties
- **Logic errors**: Incorrect algorithm implementation
- **Configuration errors**: Missing environment variables
- **Syntax errors**: Code compilation failures

**Log extensively, fix the code, may require service restart**

## Error Response Format

### Standard Error Structure

**Consistent error format across all endpoints:**

```json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "The requested user could not be found",
    "details": {
      "userId": "123"
    },
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "abc123xyz",
    "path": "/api/v1/users/123",
    "documentation": "https://docs.example.com/errors/resource-not-found"
  }
}
```

### Error Code Hierarchy

**Use consistent, hierarchical error codes:**

```
VALIDATION_ERROR
├── REQUIRED_FIELD_MISSING
├── INVALID_FORMAT
└── OUT_OF_RANGE

AUTHENTICATION_ERROR
├── INVALID_CREDENTIALS
├── TOKEN_EXPIRED
└── TOKEN_INVALID

AUTHORIZATION_ERROR
├── INSUFFICIENT_PERMISSIONS
└── RESOURCE_ACCESS_DENIED

RESOURCE_ERROR
├── RESOURCE_NOT_FOUND
├── RESOURCE_ALREADY_EXISTS
└── RESOURCE_CONFLICT
```

### HTTP Status Codes

**Map errors to appropriate status codes:**

```
400 Bad Request          → Validation errors, malformed requests
401 Unauthorized         → Authentication required/failed
403 Forbidden            → Authenticated but insufficient permissions
404 Not Found            → Resource doesn't exist
405 Method Not Allowed   → HTTP method not supported
409 Conflict             → Resource conflict
422 Unprocessable Entity → Semantic validation errors
429 Too Many Requests    → Rate limit exceeded
500 Internal Server Error → Unexpected server errors
502 Bad Gateway          → Upstream service error
503 Service Unavailable  → Temporary unavailability
504 Gateway Timeout      → Upstream timeout
```

## Exception Handling

### Try-Catch Patterns

**Handle exceptions at appropriate levels:**

```
Controller/Route Layer:
├── Catch operational errors
├── Format error responses
└── Return appropriate HTTP status

Service/Business Logic Layer:
├── Catch and re-throw with context
├── Transform external errors
└── Add business context

Data Layer:
├── Catch database errors
├── Transform to domain errors
└── Handle connection issues
```

### Error Propagation

**Wrap errors with context:**

```javascript
// Low-level error
throw new Error("Connection timeout")

// Add context as it propagates
try {
  await database.query(sql)
} catch (error) {
  throw new DatabaseError(
    "Failed to fetch user",
    { userId, originalError: error }
  )
}

// Handle at controller
try {
  const user = await userService.getUser(userId)
} catch (error) {
  if (error instanceof NotFoundError) {
    return res.status(404).json({ error: { ... } })
  }
  // Let global error handler catch unexpected errors
  throw error
}
```

### Global Error Handler

**Implement centralized error handling:**

```
Global Error Handler:
1. Catch all unhandled errors
2. Log error details (stack trace, context)
3. Determine error type (operational vs programmer)
4. Format appropriate response
5. Don't expose internal details to clients
6. Send appropriate HTTP status code
```

**Example pattern:**

```javascript
// Middleware/handler that catches all errors
function errorHandler(error, req, res, next) {
  // Log error with full details
  logger.error('Request error', {
    error: error.message,
    stack: error.stack,
    requestId: req.id,
    path: req.path,
    method: req.method,
    userId: req.user?.id
  })

  // Determine response based on error type
  if (error instanceof ValidationError) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: error.message,
        details: error.details
      }
    })
  }

  if (error instanceof NotFoundError) {
    return res.status(404).json({
      error: {
        code: 'RESOURCE_NOT_FOUND',
        message: error.message
      }
    })
  }

  // Default: Internal Server Error
  // Don't expose internal details
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
      requestId: req.id
    }
  })
}
```

### Custom Error Classes

**Create domain-specific error classes:**

```javascript
class ApplicationError extends Error {
  constructor(message, statusCode, code, details) {
    super(message)
    this.name = this.constructor.name
    this.statusCode = statusCode
    this.code = code
    this.details = details
    Error.captureStackTrace(this, this.constructor)
  }
}

class ValidationError extends ApplicationError {
  constructor(message, details) {
    super(message, 400, 'VALIDATION_ERROR', details)
  }
}

class NotFoundError extends ApplicationError {
  constructor(resource, identifier) {
    super(
      `${resource} not found`,
      404,
      'RESOURCE_NOT_FOUND',
      { resource, identifier }
    )
  }
}

class AuthenticationError extends ApplicationError {
  constructor(message = 'Authentication required') {
    super(message, 401, 'AUTHENTICATION_ERROR')
  }
}
```

## Logging Errors

### What to Log

**Detailed error logging:**

```javascript
logger.error('Error processing request', {
  // Error details
  error: error.message,
  errorCode: error.code,
  stack: error.stack,

  // Request context
  requestId: req.id,
  path: req.path,
  method: req.method,
  query: req.query,

  // User context (if authenticated)
  userId: req.user?.id,
  userEmail: req.user?.email,

  // Additional context
  timestamp: new Date().toISOString(),
  environment: process.env.NODE_ENV
})
```

### What NOT to Log

**Never log sensitive information:**
- Passwords
- Credit card numbers
- Session tokens
- Private keys
- Personal identifying information (mask if needed)
- Full request bodies (may contain passwords)

### Log Levels

**Use appropriate log levels:**

```
ERROR:   Errors that need immediate attention
WARN:    Unexpected but handled situations
INFO:    Important application events
DEBUG:   Detailed diagnostic information
TRACE:   Very detailed flow information
```

## Client Communication

### User-Friendly Error Messages

**Balance detail with security:**

```json
// Good - helpful without exposing internals
{
  "error": {
    "message": "Email address is already registered",
    "code": "DUPLICATE_EMAIL"
  }
}

// Bad - too vague
{
  "error": {
    "message": "An error occurred"
  }
}

// Bad - exposes internals
{
  "error": {
    "message": "Duplicate key error in users table on email_idx: user@example.com"
  }
}
```

### Validation Errors

**Provide field-specific feedback:**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed for 3 fields",
    "details": [
      {
        "field": "email",
        "message": "Email address is required",
        "code": "REQUIRED_FIELD"
      },
      {
        "field": "password",
        "message": "Password must be at least 8 characters",
        "code": "MIN_LENGTH",
        "min": 8
      },
      {
        "field": "age",
        "message": "Age must be between 18 and 120",
        "code": "OUT_OF_RANGE",
        "min": 18,
        "max": 120
      }
    ]
  }
}
```

### Error Documentation

**Link to documentation:**

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests",
    "documentation": "https://docs.example.com/errors/rate-limiting",
    "retryAfter": 3600
  }
}
```

## Recovery Strategies

### Retry Logic

**Implement exponential backoff for transient failures:**

```
Retry strategy for external service calls:
1. Initial delay: 1 second
2. Max retries: 3
3. Exponential backoff: 1s, 2s, 4s
4. Jitter: Add randomness to avoid thundering herd
5. Circuit breaker: Stop retrying if service is down
```

**When to retry:**
- Network timeouts
- 429 Rate Limit (with Retry-After header)
- 502, 503, 504 (temporary server issues)

**When NOT to retry:**
- 400 Bad Request (fix the request)
- 401 Unauthorized (get new credentials)
- 404 Not Found (resource doesn't exist)
- 422 Validation Error (fix input)

### Circuit Breaker

**Prevent cascading failures:**

```
States:
- CLOSED: Normal operation, requests pass through
- OPEN: Too many failures, reject requests immediately
- HALF_OPEN: Test if service recovered

Transitions:
CLOSED → OPEN: After N failures
OPEN → HALF_OPEN: After timeout
HALF_OPEN → CLOSED: If test request succeeds
HALF_OPEN → OPEN: If test request fails
```

### Graceful Degradation

**Continue partial functionality:**

```
If recommendation service fails:
- ✓ Continue serving main content
- ✗ Hide recommendations section
- ✓ Log error for investigation
- ✓ Return partial success to client
```

### Fallback Strategies

**Provide alternatives when primary fails:**

```
Primary: External geocoding API
Fallback: Local geocoding database
Final: Return null, let client handle gracefully
```

## Error Handling Patterns

### Async Error Handling

**Catch async errors properly:**

```javascript
// Good - errors are caught
async function handler(req, res, next) {
  try {
    const data = await service.getData()
    res.json(data)
  } catch (error) {
    next(error) // Pass to error handler
  }
}

// Better - wrapper handles errors
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next)
}

// Usage
app.get('/data', asyncHandler(async (req, res) => {
  const data = await service.getData()
  res.json(data)
}))
```

### Database Error Handling

**Transform database errors:**

```javascript
try {
  await db.users.insert({ email })
} catch (error) {
  // Transform database-specific errors
  if (error.code === '23505') { // Postgres unique violation
    throw new ValidationError('Email already exists', {
      field: 'email',
      code: 'DUPLICATE_EMAIL'
    })
  }

  if (error.code === 'ER_DUP_ENTRY') { // MySQL duplicate
    throw new ValidationError('Email already exists', {
      field: 'email',
      code: 'DUPLICATE_EMAIL'
    })
  }

  // Unknown database error
  throw new DatabaseError('Failed to create user', error)
}
```

### Validation Error Aggregation

**Collect all validation errors:**

```javascript
function validateUser(data) {
  const errors = []

  if (!data.email) {
    errors.push({
      field: 'email',
      code: 'REQUIRED',
      message: 'Email is required'
    })
  } else if (!isValidEmail(data.email)) {
    errors.push({
      field: 'email',
      code: 'INVALID_FORMAT',
      message: 'Invalid email format'
    })
  }

  if (!data.password) {
    errors.push({
      field: 'password',
      code: 'REQUIRED',
      message: 'Password is required'
    })
  } else if (data.password.length < 8) {
    errors.push({
      field: 'password',
      code: 'MIN_LENGTH',
      message: 'Password must be at least 8 characters'
    })
  }

  if (errors.length > 0) {
    throw new ValidationError('Validation failed', errors)
  }
}
```

## Best Practices Summary

1. **Use consistent error format** across all endpoints
2. **Return appropriate HTTP status codes**
3. **Provide machine-readable error codes**
4. **Include helpful error messages** (without exposing internals)
5. **Log errors with full context** (request ID, user, stack trace)
6. **Never log sensitive data**
7. **Implement global error handler** for unhandled errors
8. **Create custom error classes** for domain errors
9. **Validate input early** and return all validation errors
10. **Use try-catch appropriately** at each layer
11. **Add context** as errors propagate
12. **Implement retry logic** for transient failures
13. **Use circuit breakers** for external services
14. **Provide fallbacks** when possible
15. **Document error codes** and meanings
16. **Monitor error rates** and patterns
17. **Alert on critical errors** immediately
18. **Don't expose stack traces** to clients
19. **Handle async errors** properly
20. **Test error scenarios** explicitly

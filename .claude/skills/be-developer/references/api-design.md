# API Design Best Practices

Language-agnostic principles for designing robust, maintainable, and user-friendly APIs.

## Table of Contents

1. [RESTful API Design](#restful-api-design)
2. [Request and Response Patterns](#request-and-response-patterns)
3. [Error Handling](#error-handling)
4. [Versioning](#versioning)
5. [Pagination](#pagination)
6. [Filtering and Sorting](#filtering-and-sorting)
7. [Rate Limiting](#rate-limiting)
8. [API Documentation](#api-documentation)

## RESTful API Design

### Resource-Based URLs

Use nouns for resources, not verbs:

**Good:**
```
GET    /users           # List users
GET    /users/123       # Get specific user
POST   /users           # Create user
PUT    /users/123       # Update user (full)
PATCH  /users/123       # Update user (partial)
DELETE /users/123       # Delete user
```

**Bad:**
```
GET  /getUsers
POST /createUser
POST /users/delete/123
```

### HTTP Methods Semantics

Use HTTP methods correctly:

- **GET**: Retrieve resources (safe, idempotent, cacheable)
- **POST**: Create new resources (not idempotent)
- **PUT**: Replace entire resource (idempotent)
- **PATCH**: Partial update (not necessarily idempotent)
- **DELETE**: Remove resource (idempotent)

### Resource Relationships

**Sub-resources:**
```
GET /users/123/posts        # Get posts by user 123
GET /users/123/posts/456    # Get specific post by user 123
POST /users/123/posts       # Create post for user 123
```

**Related resources via query parameters:**
```
GET /posts?author=123       # Get posts filtered by author
GET /posts?category=tech    # Get posts by category
```

### Naming Conventions

- Use **lowercase** for URLs
- Use **plural nouns** for collections: `/users`, `/posts`, `/orders`
- Use **hyphens** for multi-word resources: `/user-profiles`, `/payment-methods`
- Be **consistent** across your API

## Request and Response Patterns

### Request Format

**POST/PUT/PATCH request body:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "preferences": {
    "newsletter": true,
    "notifications": false
  }
}
```

**Use camelCase or snake_case consistently:**
- JavaScript/TypeScript → camelCase
- Python → snake_case
- Choose one and stick with it across your entire API

### Response Format

**Single resource:**
```json
{
  "id": "123",
  "email": "user@example.com",
  "name": "John Doe",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

**Collection with metadata:**
```json
{
  "data": [
    { "id": "1", "name": "Item 1" },
    { "id": "2", "name": "Item 2" }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

**Successful creation (201 Created):**
```json
{
  "id": "123",
  "email": "user@example.com",
  "name": "John Doe",
  "createdAt": "2024-01-15T10:30:00Z"
}
```
Include `Location` header: `Location: /users/123`

### HTTP Status Codes

**Success Codes:**
- `200 OK` - Successful GET, PUT, PATCH, or DELETE
- `201 Created` - Successful POST creating a new resource
- `204 No Content` - Successful DELETE or update with no response body

**Client Error Codes:**
- `400 Bad Request` - Invalid request data, validation errors
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - Authenticated but insufficient permissions
- `404 Not Found` - Resource doesn't exist
- `405 Method Not Allowed` - HTTP method not supported for this endpoint
- `409 Conflict` - Resource conflict (duplicate, version mismatch)
- `422 Unprocessable Entity` - Semantic validation errors
- `429 Too Many Requests` - Rate limit exceeded

**Server Error Codes:**
- `500 Internal Server Error` - Unexpected server error
- `502 Bad Gateway` - Upstream service error
- `503 Service Unavailable` - Temporary unavailability (maintenance, overload)
- `504 Gateway Timeout` - Upstream service timeout

## Error Handling

### Consistent Error Format

**Standard error response:**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The provided data is invalid",
    "details": [
      {
        "field": "email",
        "message": "Email address is required"
      },
      {
        "field": "password",
        "message": "Password must be at least 8 characters"
      }
    ],
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "abc123xyz",
    "documentation": "https://api.example.com/docs/errors#validation"
  }
}
```

### Error Code Naming

Use descriptive, machine-readable error codes:

```
RESOURCE_NOT_FOUND
VALIDATION_ERROR
AUTHENTICATION_REQUIRED
INSUFFICIENT_PERMISSIONS
DUPLICATE_RESOURCE
RATE_LIMIT_EXCEEDED
INTERNAL_SERVER_ERROR
```

### Validation Errors

Provide specific field-level errors:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Must be a valid email address",
        "code": "INVALID_FORMAT"
      },
      {
        "field": "age",
        "message": "Must be at least 18",
        "code": "OUT_OF_RANGE"
      }
    ]
  }
}
```

## Versioning

### URL Versioning (Recommended)

```
https://api.example.com/v1/users
https://api.example.com/v2/users
```

**Pros:**
- Clear and explicit
- Easy to route and cache
- Works with all clients

**When to version:**
- Breaking changes to request/response format
- Removed or renamed fields
- Changed behavior
- Changed authentication

**Backward compatibility:**
- Add new fields without versioning
- Make fields optional when possible
- Deprecate before removing

### Deprecation

Announce deprecations clearly:

```json
{
  "data": [...],
  "deprecated": true,
  "deprecationDate": "2024-06-01",
  "sunsetDate": "2024-12-01",
  "alternativeEndpoint": "/v2/users",
  "migrationGuide": "https://docs.example.com/migrate-v2"
}
```

## Pagination

### Offset-Based Pagination

**Request:**
```
GET /users?page=2&limit=20
```

**Response:**
```json
{
  "data": [...],
  "pagination": {
    "page": 2,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": true
  }
}
```

**Pros:** Simple, allows jumping to specific pages
**Cons:** Performance issues with large offsets, inconsistent with inserts/deletes

### Cursor-Based Pagination (Recommended for large datasets)

**Request:**
```
GET /users?cursor=eyJpZCI6MTIzfQ&limit=20
```

**Response:**
```json
{
  "data": [...],
  "pagination": {
    "nextCursor": "eyJpZCI6MTQzfQ",
    "prevCursor": "eyJpZCI6MTAzfQ",
    "hasNext": true,
    "limit": 20
  }
}
```

**Pros:** Consistent results, better performance
**Cons:** Can't jump to arbitrary pages

## Filtering and Sorting

### Filtering

**Simple filters:**
```
GET /posts?status=published
GET /posts?author=123&category=tech
```

**Complex filters:**
```
GET /posts?filter[status]=published
GET /posts?filter[createdAt][gte]=2024-01-01
GET /posts?filter[views][gt]=1000
```

**Operators:**
- `eq` - equals
- `ne` - not equals
- `gt` / `gte` - greater than / greater than or equal
- `lt` / `lte` - less than / less than or equal
- `in` - in array
- `like` - pattern matching (use carefully)

### Sorting

```
GET /users?sort=createdAt          # Ascending
GET /users?sort=-createdAt         # Descending (- prefix)
GET /users?sort=lastName,firstName # Multiple fields
```

### Field Selection (Sparse Fieldsets)

Allow clients to request specific fields:

```
GET /users?fields=id,email,name
```

Response only includes requested fields:
```json
{
  "data": [
    { "id": "1", "email": "user1@example.com", "name": "User 1" },
    { "id": "2", "email": "user2@example.com", "name": "User 2" }
  ]
}
```

## Rate Limiting

### Response Headers

Include rate limit information in responses:

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1705315200
Retry-After: 3600
```

### Rate Limit Exceeded Response

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests",
    "retryAfter": 3600,
    "limit": 1000,
    "window": "1 hour"
  }
}
```

## API Documentation

### Essential Documentation

Document every endpoint with:

1. **Description** - What the endpoint does
2. **URL** - Full path with parameters
3. **Method** - HTTP method
4. **Authentication** - Required auth type
5. **Request** - Headers, body schema, parameters
6. **Response** - Status codes, body schema, examples
7. **Errors** - Possible error codes and meanings
8. **Examples** - Real request/response examples

### OpenAPI/Swagger

Use OpenAPI 3.0 specification for machine-readable documentation:

```yaml
paths:
  /users/{id}:
    get:
      summary: Get user by ID
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Successful response
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '404':
          description: User not found
```

## Best Practices Summary

1. **Use nouns for resources, not verbs**
2. **Use HTTP methods correctly** (GET, POST, PUT, PATCH, DELETE)
3. **Return appropriate status codes**
4. **Provide consistent error formats** with machine-readable codes
5. **Version your API** when making breaking changes
6. **Paginate large result sets**
7. **Support filtering and sorting**
8. **Implement rate limiting**
9. **Document everything** with OpenAPI spec
10. **Be consistent** in naming, formatting, and patterns
11. **Use HTTPS** everywhere
12. **Include request IDs** for debugging
13. **Support CORS** appropriately
14. **Cache responses** when possible (ETags, Cache-Control)
15. **Monitor and log** API usage and errors

# API Design

## Contents
- [RESTful Standards](#restful-standards)
  - [Resource Naming](#resource-naming)
  - [HTTP Methods](#http-methods)
  - [HTTP Status Codes](#http-status-codes)
- [API Versioning](#api-versioning)
- [Query Parameters](#query-parameters)
- [Data Transfer Objects (DTOs)](#data-transfer-objects-dtos)
- [Validation Error Responses](#validation-error-responses)
- [Consistent Error Format](#consistent-error-format)
- [API Documentation](#api-documentation)
- [Internal Implementation Hiding](#internal-implementation-hiding)
- [HATEOAS (Optional)](#hateoas-optional)

---

## RESTful Standards

**Resource Naming**
- [ ] Use nouns for resources, not verbs
- [ ] Use plural nouns for collections
- [ ] Consistent naming conventions

**Bad:**
```
POST /createUser
GET /getUsers
DELETE /deleteUser/123
```

**Good:**
```
POST /users
GET /users
DELETE /users/123
```

---

**HTTP Methods**
- [ ] HTTP methods used correctly
- [ ] Idempotent operations for PUT/DELETE
- [ ] Safe operations for GET

**Correct usage:**
- **GET**: Retrieve resource(s) - safe, idempotent
- **POST**: Create resource - not idempotent
- **PUT**: Update/replace resource - idempotent
- **PATCH**: Partial update - not necessarily idempotent
- **DELETE**: Remove resource - idempotent

**Red Flags:**
- Using GET for state-changing operations
- Using POST for updates (should be PUT/PATCH)
- Non-idempotent PUT operations

---

**HTTP Status Codes**
- [ ] Appropriate status codes returned
- [ ] Consistent status code usage

**Common codes:**
- **200 OK**: Successful GET, PUT, PATCH
- **201 Created**: Successful POST (resource created)
- **204 No Content**: Successful DELETE
- **400 Bad Request**: Invalid client input
- **401 Unauthorized**: Authentication required
- **403 Forbidden**: Authenticated but not authorized
- **404 Not Found**: Resource doesn't exist
- **409 Conflict**: Resource conflict (e.g., duplicate)
- **422 Unprocessable Entity**: Validation error
- **500 Internal Server Error**: Server error

**Bad:**
```
// Always returns 200, even for errors
response.status = 200
response.body = { error: 'User not found' }
```

**Good:**
```
response.status = 404
response.body = {
  error: {
    code: 'USER_NOT_FOUND',
    message: 'User not found'
  }
}
```

---

## API Versioning

**Check:**
- [ ] Versioning strategy implemented
- [ ] Backward compatibility maintained

**Versioning approaches:**
- URL path: `/api/v1/users`
- Header: `Accept: application/vnd.api+json; version=1`
- Query parameter: `/users?version=1` (not recommended)

**Example:**
```
GET /api/v1/users
GET /api/v2/users  # New version with breaking changes
```

---

## Query Parameters

**Check:**
- [ ] Pagination support
- [ ] Filtering support
- [ ] Sorting support

**Pagination:**
```
GET /users?page=1&limit=50
GET /users?offset=0&limit=50
```

**Filtering:**
```
GET /users?role=admin&status=active
```

**Sorting:**
```
GET /users?sort=createdAt&order=desc
GET /users?sort=-createdAt  # Minus for descending
```

---

## Data Transfer Objects (DTOs)

**Check:**
- [ ] DTOs used to control API contracts
- [ ] Input and output DTOs defined
- [ ] Internal models not exposed directly

**Red Flags:**
- Exposing database entities directly
- Returning internal implementation details
- No validation on input DTOs

**Bad:**
```
// Exposing database entity directly
GET /users/{id}:
  user = database.findById(id)
  return user  // Includes all DB fields, including sensitive ones
```

**Good:**
```
// Using DTOs
class UserResponseDTO {
  id
  name
  email
  // password, internal fields excluded

  constructor(user) {
    this.id = user.id
    this.name = user.name
    this.email = user.email
  }
}

GET /users/{id}:
  user = database.findById(id)
  return UserResponseDTO(user)
```

---

## Validation Error Responses

**Check:**
- [ ] Field-level validation errors provided
- [ ] Clear error messages
- [ ] Consistent error format

**Bad:**
```
{
  "error": "Validation failed"
}
```

**Good:**
```
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "fields": [
      {
        "field": "email",
        "message": "Invalid email format"
      },
      {
        "field": "age",
        "message": "Must be at least 18"
      }
    ]
  }
}
```

---

## Consistent Error Format

**Check:**
- [ ] Consistent error structure across all endpoints
- [ ] Machine-readable error codes
- [ ] Human-readable error messages

**Standard format:**
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {}  // Optional additional context
  }
}
```

---

## API Documentation

**Check:**
- [ ] All public endpoints documented
- [ ] Request/response examples provided
- [ ] Error cases documented

**Documentation should include:**
- Endpoint URL and method
- Request parameters
- Request body schema
- Response schema
- Status codes
- Error responses
- Authentication requirements

**Tools:**
- OpenAPI/Swagger
- API Blueprint
- Postman Collections

---

## Internal Implementation Hiding

**Check:**
- [ ] Internal details not exposed in API
- [ ] Technology choices hidden
- [ ] Error messages don't reveal internals

**Bad:**
```
{
  "error": "MongoError: duplicate key error collection: users.email"
}
```

**Good:**
```
{
  "error": {
    "code": "DUPLICATE_EMAIL",
    "message": "Email already exists"
  }
}
```

---

## HATEOAS (Optional)

**Check:**
- [ ] Hypermedia links included (if REST Level 3)

**Example:**
```json
{
  "id": 123,
  "name": "John Doe",
  "_links": {
    "self": { "href": "/users/123" },
    "orders": { "href": "/users/123/orders" },
    "profile": { "href": "/users/123/profile" }
  }
}
```

# Input Format Parsing Guide

This reference explains how to parse various input formats to extract data models for mock generation.

## Parsing Strategy

When given any input, follow this systematic approach:

1. **Identify the format**: TypeScript types, Zod schemas, OpenAPI spec, JSON example, or text description
2. **Extract the shape**: Determine fields, types, required vs optional, nested structures
3. **Infer relationships**: Identify related entities, foreign keys, one-to-many relationships
4. **Generate TypeScript types**: Create canonical TypeScript interfaces from the extracted shape
5. **Create fixtures**: Generate realistic mock data matching the types

## Format 1: TypeScript Interfaces/Types

**Input example:**
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user' | 'guest';
  createdAt: string;
  profile?: {
    avatar?: string;
    bio?: string;
  };
}
```

**Parsing approach:**
- Already in ideal format
- Note optional fields (`?`)
- Preserve union types and literal types
- Keep nested object structures

## Format 2: Zod Schemas

**Input example:**
```typescript
const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(1),
  role: z.enum(['admin', 'user', 'guest']),
  createdAt: z.string().datetime(),
  profile: z.object({
    avatar: z.string().url().optional(),
    bio: z.string().optional(),
  }).optional(),
});
```

**Parsing approach:**
- Extract field names and types from schema methods
- `.optional()` = optional field (`?` in TypeScript)
- `.enum()` = union type
- `.uuid()`, `.email()`, `.url()`, `.datetime()` inform fixture generation
- Convert to TypeScript interface
- Note validation constraints for realistic fixtures

## Format 3: OpenAPI/Swagger Specifications

**Input example:**
```yaml
components:
  schemas:
    User:
      type: object
      required:
        - id
        - email
        - name
        - role
      properties:
        id:
          type: string
          format: uuid
        email:
          type: string
          format: email
        name:
          type: string
        role:
          type: string
          enum: [admin, user, guest]
        createdAt:
          type: string
          format: date-time
        profile:
          type: object
          properties:
            avatar:
              type: string
              format: uri
            bio:
              type: string
```

**Parsing approach:**
- `required` array = non-optional fields
- `properties` = field definitions
- `type` + `format` = TypeScript type mapping:
  - `string` + `uuid` = `string` (UUID format)
  - `string` + `email` = `string` (email format)
  - `string` + `date-time` = `string` (ISO datetime)
  - `string` + `uri` = `string` (URL)
  - `integer` = `number`
  - `boolean` = `boolean`
  - `array` with `items` = `Type[]`
- `enum` = union type
- Parse `paths` section for endpoint structure and methods

## Format 4: JSON Examples

**Input example:**
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "email": "john@example.com",
  "name": "John Doe",
  "role": "user",
  "createdAt": "2024-01-15T10:30:00Z",
  "profile": {
    "avatar": "https://example.com/avatar.jpg",
    "bio": "Software engineer"
  }
}
```

**Parsing approach:**
- Infer types from values:
  - String that looks like UUID = `string` (note UUID format)
  - String that looks like email = `string` (note email format)
  - String that looks like ISO date = `string` (note datetime format)
  - String that looks like URL = `string` (note URL format)
  - Number = `number`
  - Boolean = `boolean`
  - Array = `Type[]` (infer element type)
  - Object = nested interface
- All fields appear required (unless explicitly `null`)
- Analyze value patterns for fixture generation
- Ask user about optional fields if unclear

## Format 5: Plain Text Descriptions

**Input example:**
```
We need to mock a user API with:
- User ID (UUID)
- Email address
- Full name
- Role (can be admin, user, or guest)
- Account creation date
- Optional profile with avatar URL and bio
```

**Parsing approach:**
- Extract entity name ("user")
- Parse field list with types:
  - "User ID (UUID)" = `id: string` with UUID format
  - "Email address" = `email: string` with email format
  - "Full name" = `name: string`
  - "Role (can be X, Y, or Z)" = `role: 'X' | 'Y' | 'Z'`
  - "creation date" = `createdAt: string` with datetime format
  - "Optional X" = field with `?`
- Ask clarifying questions if needed:
  - "Should the ID be auto-generated or user-provided?"
  - "Are there any required vs optional fields?"
  - "What format should dates use?"

## Format 6: Existing API Documentation

**Input example:**
```
GET /api/users/{id}
Returns user information

Response:
{
  "id": "string",
  "email": "string",
  "name": "string",
  "role": "string",
  "createdAt": "string",
  "profile": {
    "avatar": "string",
    "bio": "string"
  }
}
```

**Parsing approach:**
- Extract endpoint structure for handler paths
- Parse response schema (similar to JSON example approach)
- Infer types from descriptions and examples
- Check for request parameters, query params, request body schemas
- Note HTTP methods and status codes

## Handling Multiple Entities and Relationships

When inputs describe multiple related entities:

**Example:**
```typescript
interface User {
  id: string;
  name: string;
  organizationId: string; // Foreign key
}

interface Organization {
  id: string;
  name: string;
  users?: User[]; // One-to-many
}
```

**Parsing approach:**
1. Identify all entities
2. Note foreign key fields (typically `*Id` pattern)
3. Identify relationship types:
   - `organizationId` in User = many-to-one
   - `users[]` in Organization = one-to-many
4. Generate fixtures that maintain referential integrity:
   - Create organizations first
   - Reference real organization IDs in user fixtures
5. Create handlers that support relationship queries:
   - `/organizations/{id}/users` - get users by organization
   - `/users?organizationId={id}` - filter users by organization

## Best Practices

1. **Be explicit about assumptions**: When inferring from limited info, confirm with user
2. **Preserve semantic meaning**: UUID fields should have UUID fixtures, email fields should have email fixtures
3. **Default to required**: Make fields required unless explicitly marked optional
4. **Use TypeScript as canonical**: Convert all formats to TypeScript interfaces for consistency
5. **Consider endpoints**: Parse both data models AND endpoint structure from OpenAPI/docs
6. **Validate relationships**: Ensure foreign keys reference valid IDs in fixtures

## Output Template

After parsing any input format, produce this structure:

```typescript
// 1. TypeScript interfaces (canonical data model)
interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user' | 'guest';
  createdAt: string;
  profile?: {
    avatar?: string;
    bio?: string;
  };
}

// 2. Fixture data (realistic mock data)
const userFixtures: User[] = [
  // ... generated fixtures
];

// 3. Handler structure (endpoints to mock)
// GET /api/users
// GET /api/users/:id
// POST /api/users
// PUT /api/users/:id
// PATCH /api/users/:id
// DELETE /api/users/:id
```

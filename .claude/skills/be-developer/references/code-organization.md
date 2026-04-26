# Code Organization Best Practices

Language-agnostic principles for organizing backend code for maintainability and scalability.

## Table of Contents

1. [Project Structure](#project-structure)
2. [Separation of Concerns](#separation-of-concerns)
3. [Naming Conventions](#naming-conventions)
4. [Code Style](#code-style)
5. [Documentation](#documentation)
6. [Dependencies](#dependencies)

## Project Structure

### Layered Architecture

**Organize by technical layers:**

```
src/
├── controllers/        # HTTP request handlers
├── services/          # Business logic
├── repositories/      # Data access layer
├── models/            # Data models/entities
├── middleware/        # Request processing
├── utils/             # Utility functions
├── config/            # Configuration
├── types/             # Type definitions
└── app.js             # Application entry
```

**Responsibilities:**
- **Controllers**: Handle HTTP, validate input, call services, format responses
- **Services**: Business logic, orchestration, transactions
- **Repositories**: Database queries, external API calls
- **Models**: Data structures, validation rules
- **Middleware**: Authentication, logging, error handling
- **Utils**: Pure functions, helpers, formatters

### Feature-Based Structure

**Organize by business features:**

```
src/
├── features/
│   ├── users/
│   │   ├── user.controller.js
│   │   ├── user.service.js
│   │   ├── user.repository.js
│   │   ├── user.model.js
│   │   ├── user.types.js
│   │   └── user.test.js
│   ├── auth/
│   │   ├── auth.controller.js
│   │   ├── auth.service.js
│   │   ├── auth.middleware.js
│   │   └── auth.test.js
│   └── posts/
├── shared/
│   ├── middleware/
│   ├── utils/
│   └── config/
└── app.js
```

**Benefits:**
- Related code stays together
- Easier to find and modify features
- Clear boundaries between features
- Scales well for large applications

### Domain-Driven Design (DDD)

**Organize by business domains:**

```
src/
├── domain/
│   ├── entities/           # Business entities
│   ├── value-objects/      # Immutable values
│   ├── aggregates/         # Aggregate roots
│   ├── repositories/       # Repository interfaces
│   └── services/           # Domain services
├── application/
│   ├── use-cases/          # Application use cases
│   ├── commands/           # Command handlers
│   ├── queries/            # Query handlers
│   └── dtos/               # Data transfer objects
├── infrastructure/
│   ├── database/           # Database implementation
│   ├── http/               # HTTP/API layer
│   ├── messaging/          # Message queues
│   └── external/           # External services
└── presentation/
    ├── controllers/        # HTTP controllers
    └── middleware/         # HTTP middleware
```

**Use when:**
- Complex business domains
- Large applications
- Need clear boundaries
- Multiple teams

## Separation of Concerns

### Single Responsibility Principle

**Each module should have one reason to change:**

**Bad:**
```javascript
// UserController doing too much
class UserController {
  async createUser(req, res) {
    // Validation
    if (!req.body.email) return res.status(400).json(...)

    // Business logic
    const hashedPassword = await bcrypt.hash(req.body.password, 10)

    // Database
    const user = await db.query('INSERT INTO users...')

    // Email
    await sendgrid.send({ to: user.email, subject: 'Welcome' })

    // Response
    res.json(user)
  }
}
```

**Good:**
```javascript
// Separated concerns
class UserController {
  async createUser(req, res) {
    const userData = req.body
    const user = await this.userService.createUser(userData)
    res.status(201).json(user)
  }
}

class UserService {
  async createUser(userData) {
    this.validator.validate(userData)
    const hashedPassword = await this.hashPassword(userData.password)
    const user = await this.userRepository.create({
      ...userData,
      password: hashedPassword
    })
    await this.emailService.sendWelcomeEmail(user.email)
    return user
  }
}
```

### Dependency Injection

**Inject dependencies instead of hard-coding:**

**Bad:**
```javascript
class UserService {
  async createUser(data) {
    // Hard-coded dependencies
    const repo = new UserRepository()
    const email = new EmailService()

    const user = await repo.create(data)
    await email.send(user.email)
    return user
  }
}
```

**Good:**
```javascript
class UserService {
  constructor(userRepository, emailService) {
    this.userRepository = userRepository
    this.emailService = emailService
  }

  async createUser(data) {
    const user = await this.userRepository.create(data)
    await this.emailService.sendWelcomeEmail(user.email)
    return user
  }
}

// Usage
const userService = new UserService(
  new UserRepository(database),
  new EmailService(config)
)
```

**Benefits:**
- Easier testing (mock dependencies)
- Loose coupling
- Flexible configuration
- Clearer dependencies

### Interface Segregation

**Define clear interfaces:**

```typescript
// Good - small, focused interfaces
interface UserRepository {
  findById(id: string): Promise<User>
  create(data: UserData): Promise<User>
  update(id: string, data: Partial<UserData>): Promise<User>
  delete(id: string): Promise<void>
}

interface EmailService {
  send(to: string, subject: string, body: string): Promise<void>
}

// Bad - large, unfocused interface
interface UserService {
  findById(id: string): Promise<User>
  create(data: UserData): Promise<User>
  sendEmail(email: string): Promise<void>
  hashPassword(password: string): Promise<string>
  generateToken(user: User): string
}
```

## Naming Conventions

### File Naming

**Consistent file naming:**

```
JavaScript/TypeScript:
- camelCase: userService.js, authMiddleware.js
- PascalCase: UserModel.js, UserController.js
- kebab-case: user-service.js, auth-middleware.js

Python:
- snake_case: user_service.py, auth_middleware.py

Choose one convention and stick with it
```

### Variable Naming

**Descriptive names:**

**Good:**
```javascript
const userId = req.params.id
const activeUsers = users.filter(u => u.isActive)
const MAX_RETRY_ATTEMPTS = 3
```

**Bad:**
```javascript
const uid = req.params.id
const arr = users.filter(u => u.isActive)
const max = 3
```

**Naming patterns:**
```
Boolean: isActive, hasPermission, canEdit
Arrays: users, posts (plural)
Functions: getUser, createPost, validateEmail (verb + noun)
Classes: UserService, EmailValidator (PascalCase)
Constants: MAX_RETRIES, API_BASE_URL (UPPER_SNAKE_CASE)
```

### Function Naming

**Clear, action-oriented names:**

**Good:**
```javascript
function calculateTotalPrice(items) { }
function validateEmail(email) { }
function getUserById(id) { }
function isAdminUser(user) { }
```

**Bad:**
```javascript
function calc(items) { }
function check(email) { }
function getData(id) { }
function admin(user) { }
```

## Code Style

### Code Formatting

**Use automated formatters:**

```
JavaScript/TypeScript: Prettier
Python: Black
Go: gofmt
Java: google-java-format

Configuration:
- Commit formatter config to repo
- Run on save in IDE
- Enforce in pre-commit hooks
- Check in CI/CD
```

### Code Linting

**Enforce code quality:**

```
JavaScript/TypeScript: ESLint
Python: Pylint, Flake8, Ruff
Go: golint
Java: Checkstyle

Rules:
- No unused variables
- No console.log in production
- Consistent naming
- Maximum function length
- Cyclomatic complexity limits
```

### Function Length

**Keep functions small and focused:**

```
Guidelines:
- Ideal: <20 lines
- Maximum: ~50 lines
- If longer, extract sub-functions
- Each function should do one thing
```

**Example refactoring:**

**Before (long function):**
```javascript
async function processOrder(orderId) {
  // 100 lines of mixed concerns
  // - validation
  // - inventory check
  // - payment processing
  // - email sending
  // - database updates
}
```

**After (extracted):**
```javascript
async function processOrder(orderId) {
  const order = await validateOrder(orderId)
  await checkInventory(order)
  await processPayment(order)
  await updateDatabase(order)
  await sendConfirmationEmail(order)
  return order
}
```

### Avoid Deep Nesting

**Reduce cognitive complexity:**

**Bad (deeply nested):**
```javascript
function processUser(user) {
  if (user) {
    if (user.isActive) {
      if (user.hasPermission('edit')) {
        if (user.subscription) {
          if (user.subscription.isValid()) {
            // Do something
          }
        }
      }
    }
  }
}
```

**Good (early returns):**
```javascript
function processUser(user) {
  if (!user) return
  if (!user.isActive) return
  if (!user.hasPermission('edit')) return
  if (!user.subscription?.isValid()) return

  // Do something
}
```

### DRY (Don't Repeat Yourself)

**Extract repeated code:**

**Bad:**
```javascript
async function getUserPosts(userId) {
  const user = await db.query('SELECT * FROM users WHERE id = ?', [userId])
  if (!user) throw new NotFoundError('User not found')

  const posts = await db.query('SELECT * FROM posts WHERE user_id = ?', [userId])
  if (!posts) throw new NotFoundError('Posts not found')

  return posts
}
```

**Good:**
```javascript
async function findOrThrow(table, id, errorMessage) {
  const result = await db.query(`SELECT * FROM ${table} WHERE id = ?`, [id])
  if (!result) throw new NotFoundError(errorMessage)
  return result
}

async function getUserPosts(userId) {
  const user = await findOrThrow('users', userId, 'User not found')
  const posts = await db.query('SELECT * FROM posts WHERE user_id = ?', [userId])
  return posts
}
```

## Documentation

### Code Comments

**When to comment:**

```javascript
// Good - Explain WHY, not WHAT
// Using exponential backoff to avoid overwhelming the API
// after previous incidents of rate limiting
for (let i = 0; i < 3; i++) {
  try {
    return await externalAPI.call()
  } catch (error) {
    await sleep(Math.pow(2, i) * 1000)
  }
}

// Bad - Stating the obvious
// Increment i
i++

// Bad - Should be refactored instead
// This is a hack because the API is inconsistent
if (data.status === 'active' || data.status === 'Active' || data.status === 'ACTIVE') {
  // ...
}
```

**Comment types:**
```
✓ Complex algorithms (explain the approach)
✓ Non-obvious decisions (why this way, not that way)
✓ Workarounds (why needed, when to remove)
✓ TODOs (what needs to be done)
✓ Important constraints (performance, security)

✗ Obvious code (the code explains itself)
✗ Commented-out code (delete it, use version control)
✗ Redundant comments (duplicating code)
```

### API Documentation

**Document public APIs:**

```javascript
/**
 * Creates a new user account
 *
 * @param {Object} userData - User registration data
 * @param {string} userData.email - User email address
 * @param {string} userData.password - User password (min 8 characters)
 * @param {string} [userData.name] - User full name (optional)
 * @returns {Promise<User>} Created user object
 * @throws {ValidationError} If email is invalid or already exists
 * @throws {DatabaseError} If database operation fails
 *
 * @example
 * const user = await createUser({
 *   email: 'user@example.com',
 *   password: 'securepass123',
 *   name: 'John Doe'
 * })
 */
async function createUser(userData) {
  // Implementation
}
```

## API Documentation

See [API.md](API.md) or visit http://localhost:3000/docs

## Testing

\`\`\`bash
npm test              # Run all tests
npm run test:unit     # Unit tests only
npm run test:coverage # Coverage report
\`\`\`

## Deployment

See [DEPLOY.md](DEPLOY.md)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md)
```

## Dependencies

### Dependency Management

**Keep dependencies organized:**

```json
{
  "dependencies": {
    // Production dependencies only
    "express": "^4.18.0",
    "pg": "^8.11.0"
  },
  "devDependencies": {
    // Development tools
    "jest": "^29.5.0",
    "eslint": "^8.40.0"
  }
}
```

### Dependency Updates

**Maintain dependencies:**

```
Strategy:
- Review updates weekly/monthly
- Test before upgrading
- Read changelogs
- Update patch versions frequently (bug fixes)
- Update minor versions regularly (features)
- Update major versions carefully (breaking changes)

Tools:
- npm audit
- npm outdated
- Dependabot
- Snyk
- Renovate
```

### Minimize Dependencies

**Every dependency is a liability:**

```
Before adding:
- Is it actively maintained?
- How many dependencies does it have?
- What's its security track record?
- Can I implement this myself simply?
- Is it truly needed?

Prefer:
- Established libraries
- Small, focused packages
- Minimal dependency trees
- Active maintenance
```

## Best Practices Summary

1. **Choose appropriate architecture** (layered, feature-based, DDD)
2. **Separate concerns** clearly (controller, service, repository)
3. **Use dependency injection**
4. **Keep functions small** (<50 lines)
5. **Use descriptive names** (variables, functions, files)
6. **Avoid deep nesting** (early returns, guard clauses)
7. **Follow DRY principle** (extract repeated code)
8. **Use consistent formatting** (Prettier, Black)
9. **Enforce linting** (ESLint, Pylint)
10. **Comment WHY, not WHAT**
11. **Document public APIs**
12. **Maintain clear README**
13. **Keep dependencies updated**
14. **Minimize dependencies**
15. **Use TypeScript** or type hints
16. **Organize imports** (group by type)
17. **Avoid magic numbers** (use named constants)
18. **Use environment variables** for configuration
19. **Keep configuration separate** from code
20. **Review and refactor** regularly

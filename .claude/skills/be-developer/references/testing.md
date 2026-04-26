# Testing Best Practices

Language-agnostic principles for comprehensive backend testing.

## Table of Contents

1. [Unit Testing](#unit-testing)
2. [Integration Testing](#integration-testing)
3. [End-to-End Testing](#end-to-end-testing)
4. [Test Organization](#test-organization)
5. [Test Data Management](#test-data-management)
6. [Continuous Testing](#continuous-testing)

## Unit Testing

### What to Unit Test

**Focus on business logic:**
- Pure functions and utilities
- Service layer methods
- Validation logic
- Data transformations
- Algorithm implementations
- Edge cases and error handling

**Don't unit test:**
- Framework code
- Third-party libraries
- Simple getters/setters
- Configuration files

### Unit Test Principles

**1. Isolate the unit under test:**
```
- Test one function/method at a time
- Mock external dependencies
- Don't test dependencies' behavior
- Focus on the unit's behavior
```

**2. Follow AAA pattern:**
```
Arrange: Setup test data and dependencies
Act: Execute the function being tested
Assert: Verify the expected outcome
```

**Example structure:**
```javascript
describe('UserService', () => {
  describe('createUser', () => {
    it('should hash password before saving', async () => {
      // Arrange
      const userData = {
        email: 'user@example.com',
        password: 'plaintext'
      }
      const mockHashFunction = jest.fn().mockResolvedValue('hashed_password')
      const mockSaveFunction = jest.fn().mockResolvedValue({ id: 1 })

      // Act
      const user = await createUser(userData, { hash: mockHashFunction, save: mockSaveFunction })

      // Assert
      expect(mockHashFunction).toHaveBeenCalledWith('plaintext')
      expect(mockSaveFunction).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'hashed_password'
      })
    })
  })
})
```

### Test Naming

**Use descriptive test names:**

**Good:**
```
✓ should return user when valid ID provided
✓ should throw NotFoundError when user doesn't exist
✓ should validate email format before saving
✓ should hash password with bcrypt before storing
```

**Bad:**
```
✗ test1
✗ testGetUser
✗ worksCorrectly
```

**Template:** `should [expected behavior] when [condition]`

### Mocking

**Mock external dependencies:**

```
Mock:
- Database calls
- External API calls
- File system operations
- Date/time functions
- Random number generators
- Email/SMS services

Don't mock:
- The unit being tested
- Simple utilities
- Pure functions
```

**Mocking strategies:**

```javascript
// 1. Dependency injection (preferred)
function createUser(userData, dependencies = {}) {
  const { hashPassword, saveUser } = dependencies
  // Use injected functions
}

// 2. Module mocking (test framework)
jest.mock('./database')
jest.mock('./emailService')

// 3. Test doubles
const mockDatabase = {
  save: jest.fn(),
  find: jest.fn()
}
```

### Test Coverage

**Aim for meaningful coverage:**
```
- 80-90% code coverage is a good target
- 100% coverage doesn't mean bug-free
- Focus on critical paths
- Test edge cases and error conditions
- Don't write tests just to increase coverage
```

**What to measure:**
- Line coverage: % of lines executed
- Branch coverage: % of decision branches tested
- Function coverage: % of functions called
- Statement coverage: % of statements executed

## Integration Testing

### What to Integration Test

**Test component interactions:**
- API endpoints (request → response)
- Database operations (CRUD)
- Authentication and authorization
- External service integrations
- Message queue operations
- Cache interactions

### API Endpoint Testing

**Test the full request-response cycle:**

```javascript
describe('POST /api/users', () => {
  it('should create user and return 201', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({
        email: 'user@example.com',
        password: 'password123',
        name: 'John Doe'
      })
      .expect(201)

    expect(response.body).toMatchObject({
      id: expect.any(String),
      email: 'user@example.com',
      name: 'John Doe'
    })
    expect(response.body.password).toBeUndefined() // No password in response
  })

  it('should return 400 for invalid email', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({
        email: 'invalid-email',
        password: 'password123'
      })
      .expect(400)

    expect(response.body.error.code).toBe('VALIDATION_ERROR')
    expect(response.body.error.details).toContainEqual(
      expect.objectContaining({ field: 'email' })
    )
  })

  it('should return 409 for duplicate email', async () => {
    // Create first user
    await request(app)
      .post('/api/users')
      .send({ email: 'user@example.com', password: 'password123' })

    // Attempt duplicate
    await request(app)
      .post('/api/users')
      .send({ email: 'user@example.com', password: 'password123' })
      .expect(409)
  })
})
```

### Database Testing

**Test database interactions:**

```javascript
describe('UserRepository', () => {
  beforeEach(async () => {
    // Clean database before each test
    await database.clear()
  })

  it('should save user to database', async () => {
    const user = await userRepository.create({
      email: 'user@example.com',
      name: 'John Doe'
    })

    const found = await userRepository.findById(user.id)
    expect(found).toMatchObject({
      email: 'user@example.com',
      name: 'John Doe'
    })
  })

  it('should enforce unique email constraint', async () => {
    await userRepository.create({ email: 'user@example.com' })

    await expect(
      userRepository.create({ email: 'user@example.com' })
    ).rejects.toThrow('Email already exists')
  })
})
```

### Authentication Testing

**Test auth flows:**

```javascript
describe('Authentication', () => {
  it('should return JWT on successful login', async () => {
    // Create user first
    await request(app)
      .post('/api/users')
      .send({ email: 'user@example.com', password: 'password123' })

    // Login
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@example.com', password: 'password123' })
      .expect(200)

    expect(response.body).toHaveProperty('token')
    expect(response.body.token).toMatch(/^[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.[A-Za-z0-9-_.+/=]*$/)
  })

  it('should reject invalid credentials', async () => {
    await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@example.com', password: 'wrong' })
      .expect(401)
  })

  it('should protect endpoint with authentication', async () => {
    await request(app)
      .get('/api/protected')
      .expect(401)

    const token = await getValidToken()
    await request(app)
      .get('/api/protected')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
  })
})
```

## End-to-End Testing

### What to E2E Test

**Test critical user journeys:**
- User registration → login → profile update
- Product search → add to cart → checkout
- Create resource → edit → delete
- Payment flow end-to-end
- Password reset flow

### E2E Test Structure

```javascript
describe('User Registration Flow', () => {
  it('should complete full registration journey', async () => {
    // 1. Visit registration page
    // 2. Fill registration form
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'newuser@example.com',
        password: 'password123',
        name: 'New User'
      })
      .expect(201)

    const { userId, token } = response.body

    // 3. Verify email sent
    expect(emailService.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'newuser@example.com',
        subject: expect.stringContaining('Verify')
      })
    )

    // 4. Verify email token
    const verifyToken = extractTokenFromEmail()
    await request(app)
      .post('/api/auth/verify-email')
      .send({ token: verifyToken })
      .expect(200)

    // 5. Login with new account
    await request(app)
      .post('/api/auth/login')
      .send({
        email: 'newuser@example.com',
        password: 'password123'
      })
      .expect(200)

    // 6. Access protected resource
    await request(app)
      .get('/api/profile')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
  })
})
```

### E2E Best Practices

**Keep E2E tests focused:**
- Test happy paths and critical flows
- Don't duplicate unit/integration test coverage
- Use realistic data
- Test against production-like environment
- Keep tests independent
- Clean up test data after each test

## Test Organization

### File Structure

**Organize tests by type:**

```
tests/
├── unit/
│   ├── services/
│   │   ├── userService.test.js
│   │   └── authService.test.js
│   ├── utils/
│   │   └── validators.test.js
│   └── models/
│       └── User.test.js
├── integration/
│   ├── api/
│   │   ├── users.test.js
│   │   ├── auth.test.js
│   │   └── posts.test.js
│   └── database/
│       └── repositories.test.js
└── e2e/
    ├── userJourneys.test.js
    └── checkoutFlow.test.js
```

### Test Lifecycle Hooks

**Use setup and teardown hooks:**

```javascript
describe('UserService', () => {
  // Run once before all tests in this suite
  beforeAll(async () => {
    await database.connect()
  })

  // Run before each test
  beforeEach(async () => {
    await database.clear()
    await database.seed()
  })

  // Run after each test
  afterEach(async () => {
    await database.clear()
  })

  // Run once after all tests
  afterAll(async () => {
    await database.disconnect()
  })

  it('test case 1', () => {})
  it('test case 2', () => {})
})
```

### Test Helpers and Fixtures

**Create reusable test utilities:**

```javascript
// testHelpers.js
export const createTestUser = async (overrides = {}) => {
  return await User.create({
    email: 'test@example.com',
    password: 'password123',
    name: 'Test User',
    ...overrides
  })
}

export const getAuthToken = async (user) => {
  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: user.email, password: 'password123' })
  return response.body.token
}

// Usage in tests
const user = await createTestUser({ email: 'custom@example.com' })
const token = await getAuthToken(user)
```

## Test Data Management

### Test Database

**Use separate test database:**

```
Strategies:
1. In-memory database (SQLite, MongoDB Memory Server)
2. Docker container (isolated, reproducible)
3. Dedicated test database (PostgreSQL, MySQL)

Benefits:
- Isolated from development/production
- Fast setup and teardown
- Can be reset between tests
```

### Data Seeding

**Seed consistent test data:**

```javascript
const seedTestData = async () => {
  const admin = await User.create({
    email: 'admin@example.com',
    role: 'admin'
  })

  const regularUser = await User.create({
    email: 'user@example.com',
    role: 'user'
  })

  const posts = await Post.createMany([
    { title: 'Post 1', authorId: admin.id },
    { title: 'Post 2', authorId: regularUser.id }
  ])

  return { admin, regularUser, posts }
}
```

### Test Data Cleanup

**Clean up after tests:**

```javascript
// Strategy 1: Clear all data before each test
beforeEach(async () => {
  await database.clear()
})

// Strategy 2: Transactions (rollback after test)
beforeEach(async () => {
  await database.beginTransaction()
})

afterEach(async () => {
  await database.rollback()
})

// Strategy 3: Delete specific test data
afterEach(async () => {
  await User.deleteMany({ email: { $regex: /test@/ } })
})
```

## Continuous Testing

### Test Automation

**Run tests automatically:**

```yaml
# CI/CD pipeline
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Install dependencies
        run: npm install
      - name: Run unit tests
        run: npm run test:unit
      - name: Run integration tests
        run: npm run test:integration
      - name: Run E2E tests
        run: npm run test:e2e
      - name: Upload coverage
        run: npm run coverage:upload
```

### Pre-commit Hooks

**Run tests before committing:**

```json
{
  "husky": {
    "hooks": {
      "pre-commit": "npm run test:unit && npm run lint",
      "pre-push": "npm test"
    }
  }
}
```

### Test Performance

**Keep tests fast:**

```
Unit tests: < 1 second total
Integration tests: < 30 seconds total
E2E tests: < 5 minutes total

Strategies:
- Run tests in parallel
- Use test database (in-memory when possible)
- Mock slow external services
- Optimize database queries in tests
- Skip slow tests in development (run in CI)
```

## Testing Patterns

### Test-Driven Development (TDD)

**Red-Green-Refactor:**

```
1. Red: Write failing test first
2. Green: Write minimal code to pass test
3. Refactor: Improve code while keeping tests green

Benefits:
- Better test coverage
- Simpler design
- Confidence in refactoring
- Living documentation
```

### Behavior-Driven Development (BDD)

**Given-When-Then format:**

```javascript
describe('User login', () => {
  it('should authenticate user with valid credentials', async () => {
    // Given: User exists in system
    await createUser({
      email: 'user@example.com',
      password: 'password123'
    })

    // When: User attempts to login
    const response = await login({
      email: 'user@example.com',
      password: 'password123'
    })

    // Then: User receives auth token
    expect(response.token).toBeDefined()
    expect(response.user.email).toBe('user@example.com')
  })
})
```

## Best Practices Summary

1. **Test behavior, not implementation**
2. **Use descriptive test names**
3. **Keep tests isolated and independent**
4. **One assertion concept per test**
5. **Use AAA pattern** (Arrange, Act, Assert)
6. **Mock external dependencies**
7. **Use separate test database**
8. **Clean up test data**
9. **Run tests automatically** in CI/CD
10. **Keep tests fast**
11. **Test edge cases and error conditions**
12. **Don't test framework code**
13. **Aim for 80-90% coverage**
14. **Write tests first** (TDD)
15. **Use test helpers** for common operations
16. **Test security** (auth, authorization, validation)
17. **Test with realistic data**
18. **Review test failures immediately**
19. **Maintain tests** like production code

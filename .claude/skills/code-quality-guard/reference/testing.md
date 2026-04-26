# Testing Practices

## Contents
- [Test Strategy](#test-strategy)
- [Testing Practices](#testing-practices)
  - [Test Behavior, Not Implementation](#test-behavior-not-implementation)
  - [Test Error Scenarios](#test-error-scenarios)
  - [Mock External Dependencies](#mock-external-dependencies)
  - [Descriptive Test Names](#descriptive-test-names)
  - [Fast Test Suites](#fast-test-suites)
  - [Independent Tests](#independent-tests)
  - [Deterministic Tests](#deterministic-tests)
- [Test Data Cleanup](#test-data-cleanup)
- [Test Coverage](#test-coverage)

---

## Test Strategy

**Check:**
- [ ] Unit tests for business logic exist
- [ ] Integration tests for workflows exist
- [ ] E2E tests for critical flows exist

**Test Distribution:**
- 70% Unit tests (fast, isolated, business logic)
- 20% Integration tests (service interactions)
- 10% E2E tests (critical user flows)

**Red Flags:**
- No tests at all
- Only E2E tests (slow, brittle)
- Critical code without tests

---

## Testing Practices

**Test Behavior, Not Implementation**
- [ ] Tests verify behavior/outcomes
- [ ] Tests don't depend on internal implementation

**Bad:**
```
// Testing implementation
test('uses cache', () => {
  spy = createSpy(cache, 'get')
  service.getUser(1)
  assert(spy.wasCalled)  // Testing HOW, not WHAT
})
```

**Good:**
```
// Testing behavior
test('returns user data', () => {
  user = service.getUser(1)
  assert(user equals { id: 1, name: 'John' })  // Testing outcome
})
```

---

**Test Error Scenarios**
- [ ] Error cases explicitly tested
- [ ] Edge cases covered

**Red Flags:**
- Only happy path tested
- No error scenario tests
- Missing edge cases

**Example:**
```
test('throws ValidationError for invalid email', () => {
  expect(() => createUser({ email: 'invalid' }))
    .toThrow(ValidationError);
});

test('handles empty array', () => {
  expect(processItems([])).toEqual([]);
});

test('handles null input', () => {
  expect(() => processItems(null)).toThrow();
});
```

---

**Mock External Dependencies**
- [ ] External dependencies mocked
- [ ] No real DB/API calls in unit tests

**Red Flags:**
- Unit tests calling real database
- Tests calling external APIs
- Slow unit tests

**Good:**
```
test('creates user', () => {
  mockDb = {
    users: { create: mockFunction(returns: { id: 1 }) }
  }

  service = new UserService(mockDb)
  result = service.createUser({ name: 'John' })

  assert(result.id equals 1)
  assert(mockDb.users.create was called)
})
```

---

**Descriptive Test Names**
- [ ] Test names explain the scenario
- [ ] Clear what's being tested

**Bad:**
```
test('test1', () => { });
test('it works', () => { });
test('user', () => { });
```

**Good:**
```
test('creates user when valid data provided', () => { });
test('throws ValidationError when email is missing', () => { });
test('returns empty array when no users exist', () => { });
```

---

**Fast Test Suites**
- [ ] Unit tests run fast (<1 second each)
- [ ] Test suite completes quickly

**Red Flags:**
- Slow unit tests (>1 second)
- Long test suite runtime
- Tests with sleep/delays

**Bad:**
```
test('processes data', async () => {
  await sleep(5000);  // Unnecessary delay
  const result = await process();
  expect(result).toBeDefined();
});
```

---

**Independent Tests**
- [ ] Tests are independent
- [ ] No shared state between tests

**Tests MUST ALWAYS be independent. Each test must run successfully in isolation and in any order.**

**Red Flags:**
- Tests depend on execution order
- Shared mutable state
- Tests affecting each other

**Bad:**
```
let user;

test('creates user', () => {
  user = createUser();  // Shared state
});

test('updates user', () => {
  updateUser(user);  // Depends on previous test
});
```

**Good:**
```
test('creates user', () => {
  const user = createUser();
  expect(user).toBeDefined();
});

test('updates user', () => {
  const user = createUser();  // Each test independent
  updateUser(user);
  expect(user.updated).toBe(true);
});
```

---

**Deterministic Tests**
- [ ] Tests produce same result every time
- [ ] No randomness or time-dependent logic

**Tests MUST ALWAYS be deterministic. Same input must produce same output every time.**

**Red Flags:**
- Tests using random values
- Tests depending on current time
- Flaky tests

**Bad:**
```
test('generates unique id', () => {
  const id = generateId();  // Random
  expect(id).toBe(12345);  // Will fail randomly
});

test('is expired', () => {
  const token = { expires: Date.now() + 1000 };
  expect(isExpired(token)).toBe(false);  // Time-dependent
});
```

**Good:**
```
test('generates unique id', () => {
  const id = generateId();
  expect(typeof id).toBe('string');
  expect(id.length).toBeGreaterThan(0);
});

test('is expired', () => {
  const now = new Date('2024-01-01');
  const token = { expires: new Date('2023-12-31') };
  expect(isExpired(token, now)).toBe(true);
});
```

---

## Test Data Cleanup

**Check:**
- [ ] Test data cleaned up after tests
- [ ] No pollution of test environment

**Red Flags:**
- Tests leaving data behind
- Growing test database
- Tests failing due to leftover data

**Good:**
```
afterEach(async () => {
  await db.users.deleteAll();
  await cache.clear();
});
```

---

## Test Coverage

**Check:**
- [ ] Critical paths have tests
- [ ] Business logic covered
- [ ] Error handling tested

**Red Flags:**
- Critical code without tests
- Business logic functions without corresponding test files
- Tests that don't actually verify behavior (empty or trivial assertions)

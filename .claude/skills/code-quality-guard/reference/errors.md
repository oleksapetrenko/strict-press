# Error Handling

## Contents
- [Error Response Standards](#error-response-standards)
- [Error Handling Patterns](#error-handling-patterns)
  - [Centralized Error Handling](#centralized-error-handling)
  - [Custom Domain Errors](#custom-domain-errors)
  - [Never Swallow Exceptions](#never-swallow-exceptions)
  - [Fail Fast](#fail-fast)
  - [Resource Cleanup](#resource-cleanup)
  - [Error Logging](#error-logging)

---

## Error Response Standards

**Check:**
- [ ] Consistent error format across application
- [ ] Appropriate error codes used
- [ ] Machine-readable error codes provided
- [ ] Context added as errors propagate
- [ ] Internal details not exposed to clients

**ALWAYS add context as errors propagate up the call stack.**

**Red Flags:**
- Inconsistent error formats
- Generic error messages
- Stack traces exposed to clients
- Missing error context

**Bad:**
```
throw new Error('Something went wrong');  // Generic
throw new Error(err.stack);  // Exposes internals
```

**Good:**
```
throw new UserNotFoundError({
  code: 'USER_NOT_FOUND',
  userId: id,
  message: 'User not found'
});
```

---

## Error Handling Patterns

**Centralized Error Handling**
- [ ] Error handling at application boundaries
- [ ] Consistent error response format

**Red Flags:**
- Try-catch in every function
- Inconsistent error responses
- No global error handler

**Example:**
```
// Good: Centralized error handler
function handleError(error, request, response) {
  response.status = error.status || 500
  response.body = {
    error: {
      code: error.code,
      message: error.message
    }
  }
}
```

---

**Custom Domain Errors**
- [ ] Domain-specific error classes exist
- [ ] Errors provide meaningful context

**Red Flags:**
- Only using built-in Error class
- Generic error types

**Good:**
```
class ValidationError extends Error {
  constructor(field, value) {
    super(`Invalid ${field}: ${value}`);
    this.field = field;
    this.value = value;
    this.code = 'VALIDATION_ERROR';
  }
}
```

---

**Never Swallow Exceptions**
- [ ] All exceptions handled or propagated
- [ ] No silent failures

**NEVER swallow exceptions silently. ALWAYS log and handle or re-throw.**

**Bad:**
```
try {
  criticalOperation();
} catch (err) {
  // Silent failure
}

try {
  operation();
} catch (err) {
  console.log(err);  // Just logging, no handling
}
```

**Good:**
```
try {
  criticalOperation();
} catch (err) {
  logger.error('Critical operation failed', { err });
  throw new SystemError('Operation failed', { cause: err });
}
```

---

**Fail Fast**
- [ ] Invalid input rejected immediately
- [ ] Validation at system boundaries

**Red Flags:**
- Late validation
- Processing continues with invalid data

**Good:**
```
function processUser(user) {
  if (!user || !user.email) {
    throw new ValidationError('email', 'required');
  }
  // Continue with valid data
}
```

---

**Resource Cleanup**
- [ ] Finally blocks or equivalent used for cleanup
- [ ] Cleanup code present on all exit paths

**ALWAYS clean up resources using finally blocks or equivalent mechanisms.**

**Red Flags:**
- Missing cleanup on error paths
- No finally block when resources are acquired

**Bad:**
```
function processFile(path) {
  const file = openFile(path);
  processData(file);  // If this fails, file never closed
  closeFile(file);
}
```

**Good:**
```
function processFile(path) {
  const file = openFile(path);
  try {
    processData(file);
  } finally {
    closeFile(file);
  }
}
```

---

**Error Logging**
- [ ] Errors logged with full context
- [ ] No sensitive data in logs

**Red Flags:**
- Missing error logs
- Insufficient context
- Passwords/tokens in logs

**Good:**
```
catch (err) {
  logger.error('User creation failed', {
    userId: user.id,
    email: user.email,  // OK
    // password: user.password,  // NEVER log this
    error: err.message,
    stack: err.stack
  });
  throw err;
}
```

# Security & Validation

## Contents
- [Input & Data Protection](#input--data-protection)
  - [Parameterized Queries](#parameterized-queries)
  - [Password Security](#password-security)
  - [Secrets Management](#secrets-management)
  - [Sensitive Data Logging](#sensitive-data-logging)
- [Validation](#validation)
- [Authentication & Authorization](#authentication--authorization)
- [Dependency Security](#dependency-security)
- [Common Security Anti-Patterns](#common-security-anti-patterns)

---

## Input & Data Protection

**Parameterized Queries**
- [ ] All database queries use parameterization
- [ ] No string concatenation in queries

**Critical - SQL Injection Prevention:**

**ALWAYS use parameterized queries. NEVER concatenate user input into SQL strings.**

```typescript
// Bad
const query = `SELECT * FROM users WHERE id = ${userId}`;  // SQL Injection!
db.query(query);

// Good
const query = 'SELECT * FROM users WHERE id = ?';
db.query(query, [userId]);
```

---

**Password Security**
- [ ] Passwords hashed with strong algorithms
- [ ] Never store plaintext passwords

**Critical:**

**NEVER store plaintext passwords. ALWAYS hash with bcrypt, Argon2, or PBKDF2.**

**Bad:**
```
user.password = password;  // Plaintext storage
```

**Good:**
```
user.passwordHash = hashPassword(password, algorithm='bcrypt', rounds=10);
```

**Acceptable algorithms:**
- bcrypt
- Argon2
- PBKDF2

**Never use:**
- MD5
- SHA1
- Plain SHA256

---

**Secrets Management**
- [ ] No hardcoded secrets
- [ ] Secrets from environment/vault

**Critical:**

**NEVER hardcode secrets in code. ALWAYS load from environment variables or secret vaults.**

**Bad:**
```
API_KEY = 'sk_live_12345abcdef'  // Hardcoded
DB_PASSWORD = 'mypassword123'
```

**Good:**
```
API_KEY = environment.get('API_KEY')
DB_PASSWORD = environment.get('DB_PASSWORD')
```

---

**Sensitive Data Logging**
- [ ] No sensitive data in logs

**Critical:**

**NEVER log sensitive data.**

**Never log:**
- Passwords
- API keys/tokens
- Credit card numbers
- Personal identifiable information (PII)
- Session IDs
- Private keys

**Bad:**
```
logger.info('User login', { email, password });  // Logs password!
logger.debug('API call', { headers });  // May contain tokens
```

**Good:**
```
logger.info('User login', { email });  // No password
logger.debug('API call', { headers: sanitizeHeaders(headers) });
```

---

## Validation

**Input Validation at Boundaries**
- [ ] All input validated at system boundaries
- [ ] Never trust client data

**Critical:**

**ALWAYS validate all input at system boundaries. NEVER trust client data.**

**Bad:**
```
function createUser(userData) {
  // No validation, trusts client data
  return db.users.create(userData);
}
```

**Good:**
```
function createUser(userData) {
  if (!userData.email || !isValidEmail(userData.email)) {
    throw new ValidationError('email', 'invalid');
  }
  if (!userData.name || userData.name.length < 2) {
    throw new ValidationError('name', 'too short');
  }
  return db.users.create(userData);
}
```

---

**Server-Side Validation**
- [ ] Validation on server-side
- [ ] Client validation is UX only

**Red Flags:**
- Only client-side validation
- Assuming client sent valid data

---

**Validation Rules**
- [ ] Check type, format, length, range, values
- [ ] Whitelist allowed values (deny by default)
- [ ] Fail fast on invalid input

**Example:**
```
function updateUserRole(userId, role) {
  const ALLOWED_ROLES = ['user', 'admin', 'moderator'];

  if (!ALLOWED_ROLES.includes(role)) {
    throw new ValidationError('role', 'not allowed');
  }

  return db.users.update(userId, { role });
}
```

---

## Authentication & Authorization

**Check:**
- [ ] Proper authentication implemented
- [ ] Authorization checks before sensitive operations
- [ ] Session management secure

**Red Flags:**
- Missing authentication
- Authorization checks in UI only
- Weak session handling

**Bad:**
```
GET /admin/users:
  // No auth check!
  users = database.users.findAll()
  return users
```

**Good:**
```
GET /admin/users:
  requireAuthentication()
  requireRole('admin')
  users = database.users.findAll()
  return users
```

---

## Dependency Security

**Check:**
- [ ] Dependencies are up to date
- [ ] Known vulnerabilities patched

**Validate with:**
- Dependency security scanning tools
- Vulnerability databases
- Package manager audit commands

**Red Flags:**
- Outdated dependencies with known CVEs
- No security updates

---

## Common Security Anti-Patterns

**Mass Assignment**
```
// Bad: Allows any field to be updated
POST /users/{id}:
  database.users.update(id, requestBody)  // User could set isAdmin: true

// Good: Whitelist fields
POST /users/{id}:
  allowedFields = extract(requestBody, ['name', 'email'])
  database.users.update(id, allowedFields)
```

**XSS (Cross-Site Scripting)**
```
// Bad: Rendering unsanitized user input
<div>{userInput}</div>

// Good: Escape/sanitize user input
<div>{escapeHtml(userInput)}</div>
```

**CSRF (Cross-Site Request Forgery)**
```
// Ensure CSRF tokens for state-changing operations
validateCSRFToken(request)
```

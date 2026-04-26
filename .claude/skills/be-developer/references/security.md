# Security Best Practices

Language-agnostic security principles for building secure backend applications.

## Table of Contents

1. [Authentication](#authentication)
2. [Authorization](#authorization)
3. [Input Validation](#input-validation)
4. [Data Protection](#data-protection)
5. [Security Headers](#security-headers)
6. [Common Vulnerabilities](#common-vulnerabilities)
7. [Secrets Management](#secrets-management)
8. [Security Monitoring](#security-monitoring)

## Authentication

### Password Security

**Hash passwords, never store plaintext:**
```
Use bcrypt, Argon2, or scrypt
Minimum 10 rounds for bcrypt
Add unique salt per password (automatic in bcrypt)
```

**Password requirements:**
- Minimum 8 characters (12+ recommended)
- Don't enforce overly complex rules (causes weak patterns)
- Check against common password lists
- Implement password strength meter
- Support passphrases

**Account lockout:**
- Lock after N failed attempts (5-10)
- Implement progressive delays
- Use CAPTCHA after failures
- Send alert emails for suspicious activity

### JWT (JSON Web Tokens)

**Structure:**
```json
{
  "header": {
    "alg": "HS256",
    "typ": "JWT"
  },
  "payload": {
    "sub": "user123",
    "iat": 1705315200,
    "exp": 1705318800,
    "roles": ["user"]
  }
}
```

**Best practices:**
- Use strong signing algorithms (HS256, RS256)
- Set short expiration times (15-60 minutes for access tokens)
- Use refresh tokens for extended sessions
- Store tokens securely (httpOnly cookies or secure storage)
- Include minimal data in payload
- Validate signature, expiration, and claims
- Use audience (aud) and issuer (iss) claims

**Token refresh pattern:**
```
Access Token: Short-lived (15min), contains user info
Refresh Token: Long-lived (7-30 days), only for getting new access tokens
```

### Session Management

**Server-side sessions:**
- Generate cryptographically random session IDs
- Store session data server-side (Redis, database)
- Set appropriate timeout (30min inactive, 24h absolute)
- Regenerate session ID after login
- Clear session on logout
- Implement concurrent session limits

**Session cookies:**
```
Set-Cookie: sessionId=abc123;
  HttpOnly;           // Prevent JavaScript access
  Secure;             // HTTPS only
  SameSite=Strict;    // CSRF protection
  Max-Age=1800;       // 30 minutes
  Path=/;
```


### OAuth 2.0 and OpenID Connect

**Use OAuth for third-party authentication:**
- Never request or store user passwords from other services
- Use authorization code flow (not implicit flow)
- Validate state parameter (CSRF protection)
- Verify redirect URIs strictly
- Use PKCE for mobile/SPA apps

## Authorization

### Role-Based Access Control (RBAC)

**Define clear roles:**
```
User Roles:
- Guest: Read public content
- User: Read + create own content
- Moderator: Read + edit any content
- Admin: Full access

Permissions:
- posts:read
- posts:create
- posts:update
- posts:delete
- users:manage
```

**Check permissions on every request:**
```
1. Authenticate user (verify identity)
2. Check authorization (verify permissions)
3. Never trust client-side authorization
4. Check at both route and business logic levels
```

### Attribute-Based Access Control (ABAC)

**More granular control:**
```
User can update post if:
- User is author of post, OR
- User is admin, OR
- User is moderator AND post is flagged
```

### Authorization Patterns

**Ownership checks:**
```
User can only access/modify their own resources
Check: resource.userId === authenticatedUser.id
```

**Hierarchical permissions:**
```
Admin inherits all Moderator permissions
Moderator inherits all User permissions
```

**Deny by default:**
```
Explicitly grant permissions
Default to denying access
Whitelist, don't blacklist
```

## Input Validation

### Validate All Input

**Never trust user input:**
- Validate on server-side (always)
- Client-side validation is UX only
- Validate type, format, length, range
- Whitelist allowed values when possible
- Sanitize before processing

### Validation Rules

**Email:**
```
- Format: regex or email validator library
- Length: max 254 characters
- Normalize: trim, lowercase
```

**Usernames:**
```
- Length: 3-30 characters
- Characters: alphanumeric, underscore, hyphen
- No consecutive special characters
- Case-insensitive uniqueness
```

**Numeric input:**
```
- Type check (is it actually a number?)
- Range check (min/max values)
- Precision check (decimal places)
```

**File uploads:**
```
- File type whitelist (check magic bytes, not extension)
- File size limits
- Scan for malware
- Store outside webroot
- Generate random filenames
- Serve through separate domain/CDN
```

### SQL Injection Prevention

**Use parameterized queries/prepared statements:**

**Good (parameterized):**
```sql
-- Using prepared statement
SELECT * FROM users WHERE email = ? AND password = ?
```

**Bad (string concatenation):**
```sql
-- DON'T DO THIS
SELECT * FROM users WHERE email = '" + email + "' AND password = '" + password + "'"
```

**ORM protection:**
- ORMs provide automatic parameterization
- Be careful with raw queries
- Validate even with ORMs

### NoSQL Injection Prevention

**Validate and sanitize MongoDB queries:**

**Bad:**
```javascript
// User input: { "$ne": null }
db.users.find({ password: userInput })
// Returns all users!
```

**Good:**
```javascript
// Validate input type
if (typeof userInput !== 'string') {
  throw new Error('Invalid input')
}
db.users.find({ password: userInput })
```

### Cross-Site Scripting (XSS) Prevention

**Output encoding:**
- Encode HTML entities when displaying user content
- Use framework auto-escaping (React, Vue, Angular)
- Sanitize HTML if allowing rich text (use libraries like DOMPurify)

**Content Security Policy:**
```
Content-Security-Policy:
  default-src 'self';
  script-src 'self' https://trusted-cdn.com;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
```

### Command Injection Prevention

**Never execute user input as system commands:**

**Bad:**
```
exec("ping " + userInput)
```

**Good:**
```
// Use libraries with safe APIs
// Validate and whitelist input
// Run with minimal privileges
// Use sandboxing/containers
```

## Data Protection

### Encryption at Rest

**Encrypt sensitive data:**
- Passwords: bcrypt/Argon2 (one-way hashing)
- PII: AES-256 (two-way encryption)
- Payment data: PCI-DSS compliance, use payment processors
- API keys: Encrypted or hashed
- Database encryption: Full-disk or column-level

### Encryption in Transit

**Use HTTPS everywhere:**
- TLS 1.2 minimum (TLS 1.3 recommended)
- Strong cipher suites
- HSTS header (force HTTPS)
- Certificate from trusted CA
- Regular certificate renewal

**Secure headers:**
```
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

### Sensitive Data Handling

**Minimize data exposure:**
- Don't log sensitive data (passwords, tokens, PII)
- Mask data in logs (credit cards: ****1234)
- Don't include sensitive data in URLs
- Clear sensitive data from memory after use
- Use separate databases for sensitive data

**Data retention:**
- Delete data when no longer needed
- Implement data retention policies
- Support user data deletion requests (GDPR)
- Securely wipe deleted data

## Security Headers

### Essential Security Headers

```http
# Prevent XSS attacks
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block

# Content Security Policy
Content-Security-Policy: default-src 'self'

# Force HTTPS
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload

# Control referrer information
Referrer-Policy: strict-origin-when-cross-origin

# Feature permissions
Permissions-Policy: geolocation=(), microphone=(), camera=()
```

### CORS (Cross-Origin Resource Sharing)

**Configure CORS carefully:**
```http
Access-Control-Allow-Origin: https://trusted-app.com
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials: true
Access-Control-Max-Age: 86400
```

**Avoid wildcards in production:**
```http
# DON'T DO THIS in production
Access-Control-Allow-Origin: *
```

## Common Vulnerabilities

### CSRF (Cross-Site Request Forgery)

**Prevention:**
- Use CSRF tokens for state-changing operations
- Check Origin/Referer headers
- Use SameSite cookies
- Require authentication for sensitive operations
- Use custom headers (X-Requested-With)

**CSRF token pattern:**
```
1. Server generates random token
2. Token stored in session
3. Token sent to client (cookie or meta tag)
4. Client includes token in requests
5. Server validates token matches session
```

### SSRF (Server-Side Request Forgery)

**Prevention:**
- Validate and whitelist URLs
- Don't allow localhost/internal IPs
- Use separate network for external requests
- Implement timeouts
- Don't expose error details

### Path Traversal

**Prevention:**
```
// Validate file paths
// Reject: ../../../etc/passwd
// Use absolute paths
// Whitelist allowed directories
// Validate against canonicalized paths
```

### XML External Entity (XXE)

**Prevention:**
- Disable external entity processing
- Use safe XML parsers
- Validate and sanitize XML input
- Use JSON instead when possible

### Mass Assignment

**Prevention:**
```
// Don't blindly accept all request data
// Whitelist allowed fields
// Use DTOs/schemas for request validation
// Separate update models from domain models
```

## Secrets Management

### Environment Variables

**Store secrets in environment variables:**
```
DATABASE_URL=postgresql://user:pass@host/db
JWT_SECRET=random-secret-key
API_KEY=secret-api-key
```

**Never commit secrets to version control:**
- Use .env files (add to .gitignore)
- Use .env.example for structure
- Rotate secrets regularly
- Use different secrets per environment

### Secrets Management Services

**Use dedicated secret managers:**
- AWS Secrets Manager
- HashiCorp Vault
- Azure Key Vault
- Google Secret Manager

**Benefits:**
- Centralized secret management
- Automatic rotation
- Access control and auditing
- Encryption at rest

### API Keys

**Secure API key handling:**
- Generate cryptographically random keys
- Hash keys in database (like passwords)
- Support key rotation
- Allow multiple keys per user
- Implement key expiration
- Rate limit per key

## Security Monitoring

### Logging Security Events

**Log security-relevant events:**
- Authentication attempts (success/failure)
- Authorization failures
- Input validation failures
- Rate limit hits
- Configuration changes
- Data access (sensitive data)

**Don't log:**
- Passwords
- Full credit card numbers
- Session tokens
- Private keys

### Monitoring and Alerts

**Set up alerts for:**
- Multiple failed login attempts
- Unusual access patterns
- High rate of 401/403 errors
- Database query anomalies
- Privilege escalation attempts
- Configuration changes

### Security Scanning

**Regular security audits:**
- Dependency vulnerability scanning
- Static code analysis (SAST)
- Dynamic application testing (DAST)
- Penetration testing
- Security code reviews

### Incident Response

**Have a plan:**
1. Detect the incident
2. Contain the threat
3. Investigate and assess
4. Remediate vulnerabilities
5. Document and learn
6. Notify affected parties

## Security Checklist

- [ ] Use HTTPS everywhere
- [ ] Hash passwords with bcrypt/Argon2
- [ ] Implement authentication and authorization
- [ ] Validate all input server-side
- [ ] Use parameterized queries (prevent SQL injection)
- [ ] Implement rate limiting
- [ ] Set security headers (CSP, HSTS, X-Frame-Options)
- [ ] Configure CORS properly
- [ ] Use CSRF tokens
- [ ] Encrypt sensitive data at rest
- [ ] Store secrets securely (env vars, secret managers)
- [ ] Log security events (not sensitive data)
- [ ] Scan dependencies for vulnerabilities
- [ ] Implement MFA for admin access
- [ ] Regular security audits
- [ ] Keep frameworks and dependencies updated
- [ ] Implement session timeout
- [ ] Use secure session cookies (HttpOnly, Secure, SameSite)
- [ ] Validate file uploads
- [ ] Implement proper error handling (don't expose internals)

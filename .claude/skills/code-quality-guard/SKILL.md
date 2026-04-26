---
name: code-quality-guard
description: Enforces SOLID principles and TypeScript best practices as continuous quality constraint during code generation. Use before implementing any feature, function, or module. Also triggers on 'clean code', 'code review', 'refactor', 'best practices', or 'code quality' mentions. Ensures outputs inherently follow security and performance principles. TypeScript only.
---

# Code Quality Guard

Ensures TypeScript code quality by design, not by correction. Applies programming best practices as **mandatory constraints during code generation**, preventing poor patterns before they are written.

---

## Adaptation Principle

**Before applying any guidance from this skill, detect and follow existing project conventions.** Check for established patterns in code organization, naming, commits, and architecture. This skill's defaults apply to new projects or areas without conventions. Consistency with existing patterns is more important than "ideal" patterns. **Exception: Universal security rules (input validation, no hardcoded secrets, parameterized queries) are non-negotiable.**

---

## How to Use This Skill

**Simple workflow for every code generation task:**

### 1. Load Appropriate Rules

Before generating code, load relevant quality principles:

**Core principles (always load):**
- **SOLID** → [reference/solid.md](reference/solid.md) - Single responsibility, dependency inversion, interface design
- **Structure** → [reference/structure.md](reference/structure.md) - Function design, naming, code organization
- **Quality** → [reference/quality.md](reference/quality.md) - DRY, KISS, YAGNI, avoiding code smells
- **Security** → [reference/security.md](reference/security.md) - Input validation, secrets, authentication
- **Error Handling** → [reference/errors.md](reference/errors.md) - Fail fast, explicit handling, cleanup
- **General** → [reference/general.md](reference/general.md) - Simplicity, explicitness, composition

**Additional rules (load when needed):**
- **Testing** → [reference/testing.md](reference/testing.md) - When writing tests
- **Performance** → [reference/performance.md](reference/performance.md) - When optimizing performance
- **Dependencies** → [reference/dependencies.md](reference/dependencies.md) - When managing dependencies
- **Type Safety** → [reference/type-safety.md](reference/type-safety.md) - For statically-typed languages
- **Logging** → [reference/logging.md](reference/logging.md) - When adding observability
- **API Design** → [reference/api-design.md](reference/api-design.md) - When creating APIs

**Note:** Apply only rules relevant to the current task. Skip sections that don't apply to your project type (e.g., database rules for frontend-only code, API design for CLI tools).

### 2. Generate Code According to Rules

Apply loaded principles while generating code:
- Follow SOLID principles (single responsibility, ALWAYS inject dependencies)
- ALWAYS validate inputs at boundaries
- ALWAYS handle errors explicitly with context
- Use clear, descriptive naming
- Keep functions small and focused
- NEVER hardcode secrets or sensitive values
- Write testable code

### 3. Verify Compliance

Quick validation that constraints were applied during generation:
- **SOLID**: Single responsibility? Dependencies injected?
- **Security**: Inputs validated? No hardcoded secrets?
- **Errors**: All paths handled? Resources cleaned up?
- **Simplicity**: Clearest solution? No premature abstraction?

**All checks should pass.** If any fails, the constraints were not properly applied during generation.

---

## Example Workflow

```
User: "Implement user registration with email validation"

Step 1: Load rules
- Core: SOLID, Structure, Security, Error Handling

Step 2: Generate code following rules

// Generated TypeScript code
interface Database {
  users: { findByEmail(email: string): Promise<User | null>; create(data: CreateUserData): Promise<User> };
}

interface EmailValidator { isValid(email: string): boolean }
interface PasswordHasher { hash(password: string): Promise<string> }
interface AppConfig { minPasswordLength: number }

class UserService {
  constructor(
    private readonly db: Database,
    private readonly emailValidator: EmailValidator,
    private readonly passwordHasher: PasswordHasher,
    private readonly config: AppConfig,
  ) {}

  async registerUser(email: string, password: string): Promise<User> {
    if (!this.emailValidator.isValid(email)) {
      throw new ValidationError('email', 'Invalid format');
    }

    if (password.length < this.config.minPasswordLength) {
      throw new ValidationError('password', 'Too short');
    }

    const existing = await this.db.users.findByEmail(email);
    if (existing) {
      throw new ConflictError('Email already registered');
    }

    const passwordHash = await this.passwordHasher.hash(password);

    try {
      return await this.db.users.create({ email, passwordHash });
    } catch (error) {
      throw new DatabaseError('Failed to create user', { cause: error });
    }
  }
}

Step 3: Verify
- ✓ Single purpose function (registerUser does one thing)
- ✓ Input validated (email format, password length)
- ✓ Dependencies injected via constructor with interfaces
- ✓ Errors handled with context (ValidationError, ConflictError, DatabaseError)
- ✓ No hardcoded secrets (config externalized)
- ✓ All parameters and return types explicitly typed

Done.
```

---

## Success Criteria

Quality is achieved when:
- No SOLID violations (single responsibility, proper dependencies)
- No security issues (validated inputs, externalized secrets)
- Comprehensive error handling (all paths covered)
- Simple, readable code (clear naming, minimal complexity)
- No "TODO" or "FIXME" comments indicating missing quality

**Goal: Generate clean code from the start, not fix it later.**

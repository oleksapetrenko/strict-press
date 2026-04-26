# General Principles

## Contents
- [Simplicity & Maintainability](#simplicity--maintainability)
  - [Write Code for Humans](#write-code-for-humans)
  - [Prefer Explicit Over Implicit](#prefer-explicit-over-implicit)
  - [Prefer Composition Over Inheritance](#prefer-composition-over-inheritance)
  - [Make Illegal States Unrepresentable](#make-illegal-states-unrepresentable)
  - [Code Should Be Easy to Delete](#code-should-be-easy-to-delete)
- [Consistency](#consistency)
- [Version Control Best Practices](#version-control-best-practices)
  - [Commit Quality](#commit-quality)
  - [Commit Messages](#commit-messages)
  - [Branch Management](#branch-management)
  - [Sensitive Data](#sensitive-data)
- [Anti-Patterns (Summary)](#anti-patterns-summary)
- [Refactoring Guidelines](#refactoring-guidelines)

---

## Simplicity & Maintainability

**Write Code for Humans**
- [ ] Code readable by other developers
- [ ] Intent clear from code structure
- [ ] Complex logic explained

**Red Flags:**
- Clever code that's hard to understand
- Unnecessary complexity
- Code that requires deep explanation

**Remember:** Code is read 10x more than it's written.

---

**Prefer Explicit Over Implicit**
- [ ] Behavior explicit, not hidden
- [ ] Dependencies clear
- [ ] Side effects obvious

**Bad (Implicit):**
```
function getUser(id) {
  logAccess(id);  // Hidden side effect
  updateCache();  // Hidden side effect
  return db.users.find(id);
}
```

**Good (Explicit):**
```
function getUser(id) {
  const user = db.users.find(id);
  logUserAccess(user);
  updateUserCache(user);
  return user;
}
```

---

**Prefer Composition Over Inheritance**
- [ ] Composition used over deep inheritance hierarchies
- [ ] Inheritance depth reasonable (max 2-3 levels)

**Red Flags:**
- Deep inheritance chains
- Inheritance used for code reuse only
- Complex class hierarchies

**Bad:**
```
class Animal { }
class Mammal extends Animal { }
class Dog extends Mammal { }
class GermanShepherd extends Dog { }  // Too deep
```

**Good (Composition):**
```
class Dog {
  constructor(behavior, traits) {
    this.behavior = behavior;
    this.traits = traits;
  }
}
```

---

**Make Illegal States Unrepresentable**
- [ ] Type system prevents invalid states
- [ ] Impossible states can't be created

**Bad:**
```
class User {
  isLoggedIn: boolean;
  sessionToken: string | null;
  // Can be: isLoggedIn=true, sessionToken=null (invalid!)
}
```

**Good:**
```
type User =
  | { status: 'logged-out' }
  | { status: 'logged-in', sessionToken: string };
// Impossible to be logged-in without token
```

---

**Code Should Be Easy to Delete**
- [ ] Loose coupling enables removal
- [ ] No hidden dependencies
- [ ] Clear boundaries

**Principle:** The best code is code you can delete without breaking the system.

---

## Consistency

**Follow Project Conventions**
- [ ] Existing patterns followed
- [ ] Style consistent with codebase
- [ ] Naming conventions respected

**Red Flags:**
- Mixing conventions (camelCase + snake_case)
- Different patterns for same operations
- Inconsistent file organization

**Check:**
```
// If project uses:
getUserById()
getOrderById()

// Don't introduce:
fetchProductWithId()  // Inconsistent
```

---

**Code Style**
- [ ] Consistent code style
- [ ] Linters configured and passing
- [ ] Formatters used

**Use:**
- Linters for code quality checks
- Formatters for consistent style
- Static analysis tools

---

## Sensitive Data in Version Control

**Check:**
- [ ] No credentials in version control
- [ ] Secrets in environment variables

**Critical - Never commit:**
- Passwords
- API keys
- Private keys
- Environment files with secrets (.env with real values)

**Use:**
- `.gitignore` for sensitive files
- Environment variables
- Secret management tools

---

**Note on Commit Messages and Branch Naming:**

Commit quality, commit message format, and branch naming conventions cannot be checked during code generation. These should be enforced via:
- Git hooks (pre-commit, commit-msg)
- CI/CD pipeline checks
- Team conventions documented in CONTRIBUTING.md

When generating code, follow the project's existing patterns for commits and branches by reviewing recent git history.

---

## Refactoring Guidelines

**When reviewing refactored code, check:**
- [ ] Behavior preserved (no functionality changes)
- [ ] Tests pass before and after
- [ ] Changes are small and incremental
- [ ] Refactoring separate from feature changes

**Red Flags:**
- Large refactoring with feature changes
- No tests for refactored code
- Behavior changed during refactoring
- Multiple concerns changed at once

**Good refactoring:**
- Single focused improvement
- All tests pass
- Commit message clearly indicates refactoring
- Can be reviewed independently

**Example commit:**
```
refactor: extract order validation logic

Extracted validation logic from OrderService.createOrder()
into separate OrderValidator class. No behavior changes.

Tests: All existing tests pass
```

# Code Quality & Cleanliness

## Contents
- [Core Principles (DRY, KISS, YAGNI)](#core-principles)
- [Code Smells](#code-smells)
- [Comments & Documentation](#comments--documentation)

---

## Core Principles

**DRY (Don't Repeat Yourself)**
- [ ] No duplicated logic
- [ ] Shared knowledge centralized

**Red Flags:**
- Copy-pasted code blocks
- Similar functions with slight variations
- Duplicated validation/error handling

**Example Violation:**
```
function validateEmail(email) {
  if (!email.includes('@')) throw new Error('Invalid');
}

function checkEmail(email) {
  if (!email.includes('@')) throw new Error('Invalid');  // Duplicate
}
```

---

**KISS (Keep It Simple, Stupid)**
- [ ] Simplest solution that works

**Red Flags:**
- Over-engineered solutions
- Complex abstractions for simple problems
- Unnecessary design patterns

---

**YAGNI (You Aren't Gonna Need It)**
- [ ] No unused code (functions, classes, conditions, variables)
- [ ] Code added only when needed, not speculatively

**Red Flags:**
- Unused functions/classes
- Redundant conditions that always evaluate the same way
- Variables that are set but never read
- Speculative generalization
- Code "for future use"

---

## Code Smells

**Large Files**
- [ ] No files over 500 lines

**Red Flags:**
- Single file over 500 lines
- File with unrelated functions/classes

---

**Magic Numbers/Strings**
- [ ] No unexplained literals
- [ ] Named constants for meaningful values

**Bad:**
```
if (status === 200) { }  // What does 200 mean?
setTimeout(() => {}, 3000);  // Why 3000?
```

**Good:**
```
const HTTP_OK = 200;
const RETRY_DELAY_MS = 3000;

if (status === HTTP_OK) { }
setTimeout(() => {}, RETRY_DELAY_MS);
```

---

**Dead Code**
- [ ] No unused functions/variables
- [ ] No unreachable code

**Red Flags:**
- Unused imports
- Unreferenced functions
- Code after return statements

**Example:**
```
function process() {
  return result;
  console.log('Done');  // Unreachable
}
```

---

**Commented-Out Code**
- [ ] No commented code blocks

**Red Flags:**
```
// function oldImplementation() {
//   // ... 50 lines
// }
```

**Use version control instead.**

---

**Side Effects**
- [ ] No hidden dependencies

**Red Flags:**
- Functions modifying global state
- Unexpected mutations
- Hidden I/O operations

**Example:**
```
function calculateTotal(items) {
  items.forEach(item => item.processed = true);  // Unexpected mutation
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

---

## Comments & Documentation

**Check:**
- [ ] Comments explain WHY, not WHAT
- [ ] Code is self-documenting
- [ ] Complex logic documented
- [ ] Public APIs documented

**Bad:**
```
// Increment counter
counter++;  // Comment states the obvious
```

**Good:**
```
// Retry count must not exceed MAX_RETRIES to prevent infinite loops
if (retryCount >= MAX_RETRIES) throw new Error();
```

**When to Comment:**
- Non-obvious business rules
- Complex algorithms
- Workarounds for external issues
- Public API documentation

**When NOT to Comment:**
- Self-evident code
- What the code does (should be clear from code itself)

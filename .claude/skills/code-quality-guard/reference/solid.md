# SOLID Principles Validation

## Contents
- [Single Responsibility Principle (SRP)](#single-responsibility-principle-srp)
- [Open/Closed Principle (OCP)](#openclosed-principle-ocp)
- [Liskov Substitution Principle (LSP)](#liskov-substitution-principle-lsp)
- [Interface Segregation Principle (ISP)](#interface-segregation-principle-isp)
- [Dependency Inversion Principle (DIP)](#dependency-inversion-principle-dip)

---

## Single Responsibility Principle (SRP)

**Check:**
- [ ] Each component has one reason to change
- [ ] Functions/classes serve a single purpose
- [ ] No God objects doing too much

**Red Flags:**
- Class with multiple unrelated methods
- Function doing multiple operations
- Mixed concerns (business logic + data access + presentation)

**Example Violation:**
```
class UserManager {
  createUser() { }      // User creation
  sendEmail() { }       // Email sending
  generateReport() { }  // Reporting
  logActivity() { }     // Logging
}
```

---

## Open/Closed Principle (OCP)

**Check:**
- [ ] Code open for extension, closed for modification
- [ ] Behavior extends through composition/inheritance

**Red Flags:**
- Switch/if-else chains for type checking
- Modifying existing code to add features
- No extension points (hooks, plugins, inheritance)

**Example Violation:**
```
function calculateDiscount(type) {
  if (type === 'regular') return 0.1;
  if (type === 'premium') return 0.2;
  if (type === 'vip') return 0.3;  // Keeps growing
}
```

---

## Liskov Substitution Principle (LSP)

**Check:**
- [ ] Subtypes substitutable for base types
- [ ] Derived classes don't break expected behavior

**Red Flags:**
- Subclass throws unexpected exceptions
- Subclass has stricter preconditions
- Subclass has weaker postconditions
- Subclass changes expected behavior

**Example Violation:**
```
class Bird {
  fly() { /* implementation */ }
}

class Penguin extends Bird {
  fly() { throw new Error("Can't fly"); }  // Breaks LSP
}
```

---

## Interface Segregation Principle (ISP)

**Check:**
- [ ] Specific interfaces over general ones
- [ ] No unused method dependencies

**Red Flags:**
- Large interfaces with many methods
- Implementations with empty/stub methods
- Clients depending on methods they don't use

**Example Violation:**
```
interface Worker {
  work();
  eat();
  sleep();
  getPaid();
}

class Robot implements Worker {
  work() { }
  eat() { }      // Not applicable
  sleep() { }    // Not applicable
  getPaid() { }  // Not applicable
}
```

---

## Dependency Inversion Principle (DIP)

**Check:**
- [ ] Dependencies on abstractions, not concrete implementations
- [ ] High-level modules independent of low-level modules

**Red Flags:**
- Direct instantiation of concrete classes inside components
- Hard-coded dependencies
- High-level logic coupled to low-level details

**Example Violation:**
```
class UserService {
  constructor() {
    this.db = new MySQLDatabase();  // Hard-coded concrete dependency
  }
}
```

**Should be:**
```
class UserService {
  constructor(db: Database) {  // Depends on abstraction
    this.db = db;
  }
}
```

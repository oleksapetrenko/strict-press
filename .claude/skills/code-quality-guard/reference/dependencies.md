# Dependency Management

## Contents
- [Dependency Injection](#dependency-injection)
- [Configuration Management](#configuration-management)
- [Circular Dependencies](#circular-dependencies)
- [Coupling & Cohesion](#coupling--cohesion)

---

## Dependency Injection

**Check:**
- [ ] Dependency injection (IoC) used
- [ ] Dependencies injected, not instantiated inside classes
- [ ] Configuration externalized

**ALWAYS inject dependencies through constructors or parameters. NEVER instantiate dependencies inside components.**

**Red Flags:**
- Hard-coded dependencies (new inside constructors)
- Tight coupling to concrete implementations
- Configuration values hard-coded in code

**Bad:**
```
class OrderService {
  constructor() {
    this.db = new MySQLDatabase();  // Hard-coded
    this.emailService = new EmailService();  // Hard-coded
    this.maxRetries = 3;  // Hard-coded config
  }
}
```

**Good:**
```
class OrderService {
  constructor(db, emailService, config) {
    this.db = db;  // Injected
    this.emailService = emailService;  // Injected
    this.maxRetries = config.maxRetries;  // External config
  }
}
```

---

## Configuration Management

**Check:**
- [ ] Configuration externalized (env vars, config files)
- [ ] No configuration hard-coded in code

**Bad:**
```
API_URL = 'https://api.production.com'
MAX_CONNECTIONS = 10
TIMEOUT = 5000
```

**Good:**
```
API_URL = environment.get('API_URL') or config.get('apiUrl')
MAX_CONNECTIONS = config.get('maxConnections')
TIMEOUT = config.get('timeout')
```

---

## Circular Dependencies

**Check:**
- [ ] No circular dependencies between modules

**Red Flags:**
- Module A imports B, B imports A
- Complex dependency cycles

**Detect:**
- Use static analysis tools or IDE features to detect circular dependencies
- Check import/dependency graphs
- Review module relationships

**Example Violation:**
```
// userService module
imports orderService from orderService module

// orderService module
imports userService from userService module  // Circular!
```

---

## Coupling & Cohesion

**Check:**
- [ ] Low coupling between modules
- [ ] High cohesion within modules

**Low Coupling:**
- Minimize dependencies between modules
- Use interfaces/abstractions
- Modules can change independently

**High Cohesion:**
- Related functionality grouped together
- Single, well-defined purpose
- No unrelated methods/functions

**Red Flags:**
- Module with many imports
- Modules tightly coupled to implementation details
- Scattered related functionality

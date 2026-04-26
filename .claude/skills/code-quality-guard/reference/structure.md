# Code Structure & Organization

## Contents
- [Function Design](#function-design)
- [Module Organization](#module-organization)
- [Separation of Concerns](#separation-of-concerns)
- [Structure Guidelines](#structure-guidelines)
- [Naming & Readability](#naming--readability)

---

## Function Design

**Check:**
- [ ] Functions small (<50 lines, ideally <30)
- [ ] Single level of abstraction per function
- [ ] Parameters: 0-2 ideal, max 3
- [ ] No boolean parameters

**Red Flags:**
- Functions over 50 lines
- Mixed abstraction levels (high-level + low-level)
- More than 3 parameters
- Boolean flags controlling behavior

**Example - Too Many Parameters:**
```
function createUser(name, email, age, address, phone, role) { }  // 6 params
```

**Example - Boolean Parameter:**
```
function saveUser(user, isAdmin) {  // Split into saveUser() and saveAdmin()
  if (isAdmin) { }
  else { }
}
```

---

## Module Organization

**Check:**
- [ ] Clear module boundaries
- [ ] No circular dependencies
- [ ] Dependencies flow in one direction
- [ ] Related code grouped together
- [ ] High cohesion, low coupling

**Red Flags:**
- Module A imports Module B, Module B imports Module A
- Scattered related functionality
- Modules with unrelated responsibilities
- Tight coupling between modules

**Validate with:**
- Use static analysis tools to detect circular dependencies
- Check import/dependency graphs in your IDE or build tools
- Review module import statements for cycles

---

## Separation of Concerns

**Check:**
- [ ] Clear layered architecture (presentation, business, data)
- [ ] Each layer has distinct responsibility
- [ ] Layers are thin and focused

**Red Flags:**
- Business logic in presentation layer
- Database queries in UI components
- Mixed concerns in single file

**Backend Example - Mixed Concerns:**
```
function processOrder(orderId) {
  const order = database.findOrder(orderId);  // Data access
  const total = order.items.reduce((sum, item) => sum + item.price, 0);  // Business logic
  sendEmail(order.user.email, `Total: ${total}`);  // Presentation/delivery
}
```

**Frontend Example - Mixed Concerns:**
```
// Bad: Component with data fetching, business logic, and presentation
function UserDashboard() {
  const [users, setUsers] = useState([]);

  // Data access
  useEffect(() => {
    fetch('/api/users').then(res => res.json()).then(setUsers);
  }, []);

  // Business logic
  const activeUsers = users.filter(u => u.status === 'active');
  const sortedUsers = activeUsers.sort((a, b) => a.name.localeCompare(b.name));

  // Presentation
  return <div>{sortedUsers.map(u => <UserCard key={u.id} user={u} />)}</div>;
}

// Good: Separated concerns
function useUsers() {  // Data access layer
  const [users, setUsers] = useState([]);
  useEffect(() => {
    fetch('/api/users').then(res => res.json()).then(setUsers);
  }, []);
  return users;
}

function filterAndSortUsers(users) {  // Business logic layer
  return users
    .filter(u => u.status === 'active')
    .sort((a, b) => a.name.localeCompare(b.name));
}

function UserDashboard() {  // Presentation component
  const users = useUsers();
  const displayUsers = filterAndSortUsers(users);
  return <div>{displayUsers.map(u => <UserCard key={u.id} user={u} />)}</div>;
}
```

---

## Structure Guidelines

**Check:**
- [ ] Flat structure, not deep nesting (max 3 levels)
- [ ] Organization follows project's established convention
- [ ] Consistent structure throughout the codebase

**Adapt to project convention:**
- If project uses feature/domain grouping → continue that pattern
- If project uses technical/layer grouping → continue that pattern
- If new project → feature grouping preferred for cohesion, but technical grouping is acceptable for framework conventions

**Red Flags:**
- Nesting deeper than 3 levels
- Mixing both organizational styles in the same project
- Inconsistent structure across similar modules

---

## Naming & Readability

**Check:**
- [ ] Names reveal intent and purpose
- [ ] No cryptic abbreviations (except loop counters)
- [ ] Boolean names are question-like (is, has, can, should)
- [ ] Consistent naming conventions
- [ ] Constants have descriptive names

**Red Flags:**
- Single-letter variables (except i, j in loops)
- Cryptic abbreviations (usr, mgr, proc)
- Inconsistent naming patterns
- Generic names (data, temp, helper)

**Bad:**
```
d = getCurrentDate()  // What does 'd' mean?
usr = getUsr()  // usr vs user inconsistent
flag = true     // What flag?
```

**Good:**
```
currentDate = getCurrentDate()
user = getUser()
isAuthenticated = true
```

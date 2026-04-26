# Security Analysis Guide

## Overview

This guide provides techniques for documenting Spring Security implementations in Java applications.

## Security Discovery

### Find Security Configuration

```bash
# Find security configuration classes
rg "@EnableWebSecurity|@EnableGlobalMethodSecurity|@EnableMethodSecurity" --include="*.java" -A 10

# Find SecurityFilterChain beans
rg "SecurityFilterChain|WebSecurityConfigurerAdapter" --include="*.java" -A 20

# Find JWT configuration
rg "JwtDecoder|JwtEncoder|@EnableResourceServer" --include="*.java" -A 5
```

### Find Authorization Annotations

```bash
# Find method-level security
rg "@PreAuthorize|@PostAuthorize|@Secured|@RolesAllowed" --include="*.java" -B 2 -A 2

# Find endpoint security
rg "@PreAuthorize.*hasRole|@PreAuthorize.*hasAuthority" --include="*.java" -B 3 -A 1
```

## Documentation Patterns

### Authentication Configuration

```markdown
### Authentication

**Configuration**: [`SecurityConfig.java:LINE`](path/to/SecurityConfig.java#LLINE)

**Strategy**: JWT Bearer Token (OAuth2 Resource Server)

**JWT Validation**:
```java
@Bean
public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http
        .oauth2ResourceServer(oauth2 -> oauth2
            .jwt(jwt -> jwt.decoder(jwtDecoder()))
        );
    return http.build();
}

@Bean
public JwtDecoder jwtDecoder() {
    return JwtDecoders.fromIssuerLocation("https://auth.example.com");
}
```

**Token Validation**:
- Issuer: `https://auth.example.com`
- Algorithm: RS256 (RSA with SHA-256)
- JWKS endpoint: `https://auth.example.com/.well-known/jwks.json`
- Token expiry: 1 hour
- Refresh token expiry: 30 days

**Claims Used**:
- `sub` — User ID
- `email` — User email
- `roles` — User roles (ROLE_USER, ROLE_ADMIN)
- `aud` — Audience (expected: "api.example.com")
- `iss` — Issuer
- `exp` — Expiration timestamp
- `iat` — Issued at timestamp
```

### Authorization Matrix

```markdown
### Authorization (RBAC)

**Roles**:
- `ROLE_USER` — Standard authenticated user
- `ROLE_ADMIN` — Administrator with full access
- `ROLE_MANAGER` — Manager with elevated permissions
- `ROLE_API_CLIENT` — Service-to-service API access

**Endpoint Authorization**:

| Endpoint | Method | Required Role | Description |
|----------|--------|---------------|-------------|
| /api/v1/users | GET | ROLE_USER | List users |
| /api/v1/users/{id} | GET | ROLE_USER | Get user by ID |
| /api/v1/users | POST | ROLE_ADMIN | Create new user |
| /api/v1/users/{id} | PUT | ROLE_ADMIN | Update user |
| /api/v1/users/{id} | DELETE | ROLE_ADMIN | Delete user |
| /api/v1/reports | GET | ROLE_MANAGER | Generate reports |
| /actuator/health | GET | PUBLIC | Health check |
| /actuator/metrics | GET | ROLE_ADMIN | System metrics |

**Implementation**:
```java
@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    @GetMapping
    @PreAuthorize("hasRole('USER')")
    public List<UserDTO> listUsers() { ... }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public UserDTO createUser(@Valid @RequestBody CreateUserRequest request) { ... }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or #id == authentication.principal.id")
    public UserDTO updateUser(@PathVariable Long id, @RequestBody UpdateUserRequest request) { ... }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteUser(@PathVariable Long id) { ... }
}
```
```

### Method-Level Security

```markdown
### Method-Level Security

**Service Layer Protection**:

```java
@Service
public class OrderService {

    @PreAuthorize("hasRole('USER')")
    @PostAuthorize("returnObject.userId == authentication.principal.id or hasRole('ADMIN')")
    public Order getOrder(Long orderId) {
        return orderRepository.findById(orderId)
            .orElseThrow(() -> new NotFoundException("Order not found"));
    }

    @PreAuthorize("hasRole('ADMIN') or #order.userId == authentication.principal.id")
    public Order updateOrder(Order order) {
        return orderRepository.save(order);
    }

    @PreAuthorize("hasAuthority('ORDER:DELETE')")
    public void deleteOrder(Long orderId) {
        orderRepository.deleteById(orderId);
    }
}
```

**Expressions**:
- `hasRole('ROLE')` — User has specified role
- `hasAuthority('AUTHORITY')` — User has specified authority
- `hasAnyRole('ROLE1', 'ROLE2')` — User has any of the roles
- `#param == authentication.principal.field` — Parameter matches user field
- `returnObject.field == ...` — Check returned object (PostAuthorize)
- `isAuthenticated()` — User is authenticated
- `permitAll()` — Allow all users
```

### Data-Level Security

```markdown
### Data-Level Security (Multi-Tenancy)

**Tenant Isolation Strategy**: Discriminator column with query filter

**Implementation**:

```java
@Entity
@Table(name = "orders")
@FilterDef(name = "tenantFilter", parameters = @ParamDef(name = "tenantId", type = "long"))
@Filter(name = "tenantFilter", condition = "tenant_id = :tenantId")
public class Order {
    @Id
    private Long id;

    @Column(name = "tenant_id", nullable = false, updatable = false)
    private Long tenantId;

    // Other fields...
}
```

**Filter Activation**:
```java
@Component
@Aspect
public class TenantFilterAspect {

    @Before("execution(* com.example.repository.*.*(..))")
    public void enableTenantFilter(JoinPoint joinPoint) {
        Session session = entityManager.unwrap(Session.class);
        Long tenantId = SecurityContextHolder.getContext()
            .getAuthentication()
            .getPrincipal()
            .getTenantId();

        session.enableFilter("tenantFilter")
            .setParameter("tenantId", tenantId);
    }
}
```

**Query Impact**:
```sql
-- Original query
SELECT * FROM orders WHERE id = ?

-- With tenant filter
SELECT * FROM orders WHERE id = ? AND tenant_id = ?
```

**Index**: Composite index on (tenant_id, id) for optimal performance
```sql
CREATE INDEX idx_orders_tenant_id ON orders(tenant_id, id);
```
```

### Data Masking

```markdown
### Data Masking by Role

**Strategy**: Custom Jackson serializer based on user role

**Implementation**:

```java
@JsonSerialize(using = SensitiveDataSerializer.class)
public class UserDTO {
    private Long id;
    private String email;

    @SensitiveData(roles = {"ROLE_ADMIN"})
    private String ssn;  // Masked for non-admin users

    @SensitiveData(roles = {"ROLE_ADMIN", "ROLE_MANAGER"})
    private String phoneNumber;  // Masked for regular users

    // getters/setters
}
```

**Custom Serializer**:
```java
public class SensitiveDataSerializer extends JsonSerializer<String> {
    @Override
    public void serialize(String value, JsonGenerator gen, SerializerProvider provider)
            throws IOException {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        SensitiveData annotation = /* get annotation from field */;
        boolean hasAccess = Arrays.stream(annotation.roles())
            .anyMatch(role -> auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals(role)));

        if (hasAccess) {
            gen.writeString(value);
        } else {
            gen.writeString("***MASKED***");
        }
    }
}
```

**Output Examples**:

Admin user:
```json
{
  "id": 123,
  "email": "user@example.com",
  "ssn": "123-45-6789",
  "phoneNumber": "555-1234"
}
```

Regular user:
```json
{
  "id": 123,
  "email": "user@example.com",
  "ssn": "***MASKED***",
  "phoneNumber": "***MASKED***"
}
```
```

### Audit Logging

```markdown
### Security Audit Logging

**Strategy**: Spring Data JPA Auditing + Custom Event Listener

**Configuration**:
```java
@Configuration
@EnableJpaAuditing(auditorAwareRef = "auditorProvider")
public class AuditConfig {

    @Bean
    public AuditorAware<String> auditorProvider() {
        return () -> Optional.ofNullable(SecurityContextHolder.getContext())
            .map(SecurityContext::getAuthentication)
            .filter(Authentication::isAuthenticated)
            .map(Authentication::getName);
    }
}
```

**Entity Auditing**:
```java
@Entity
@EntityListeners(AuditingEntityListener.class)
public class Order {
    @CreatedBy
    private String createdBy;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedBy
    private String lastModifiedBy;

    @LastModifiedDate
    private LocalDateTime lastModifiedAt;
}
```

**Custom Audit Events**:
```java
@Component
@Aspect
public class SecurityAuditAspect {

    @AfterReturning("@annotation(PreAuthorize)")
    public void logSecuredMethodAccess(JoinPoint joinPoint) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        AuditEvent event = AuditEvent.builder()
            .username(auth.getName())
            .action(joinPoint.getSignature().getName())
            .resource(joinPoint.getTarget().getClass().getSimpleName())
            .timestamp(LocalDateTime.now())
            .build();

        auditLogRepository.save(event);
    }
}
```

**Audit Log Table**:
```sql
CREATE TABLE audit_log (
    id BIGINT PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(255) NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    timestamp TIMESTAMP NOT NULL,
    INDEX idx_audit_username_timestamp (username, timestamp),
    INDEX idx_audit_resource (resource)
);
```
```

### CORS Configuration

```markdown
### CORS (Cross-Origin Resource Sharing)

**Configuration**: [`SecurityConfig.java:LINE`](path/to/SecurityConfig.java#LLINE)

```java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowedOrigins(Arrays.asList(
        "https://app.example.com",
        "https://admin.example.com"
    ));
    configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
    configuration.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "X-Tenant-ID"));
    configuration.setExposedHeaders(Arrays.asList("X-Total-Count", "X-Page-Number"));
    configuration.setAllowCredentials(true);
    configuration.setMaxAge(3600L);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/api/**", configuration);
    return source;
}
```

**Allowed Origins**:
- Production: `https://app.example.com`
- Admin: `https://admin.example.com`

**Allowed Methods**: GET, POST, PUT, DELETE, OPTIONS

**Allowed Headers**: Authorization, Content-Type, X-Tenant-ID

**Exposed Headers**: X-Total-Count, X-Page-Number

**Credentials**: Allowed

**Max Age**: 3600 seconds (1 hour)
```

## Security Testing

```markdown
### Security Test Coverage

**Controller Security Tests**:

```java
@WebMvcTest(UserController.class)
@Import(SecurityConfig.class)
class UserControllerSecurityTest {

    @Test
    @WithMockUser(roles = "USER")
    void testListUsers_asUser_shouldSucceed() throws Exception {
        mockMvc.perform(get("/api/v1/users"))
            .andExpect(status().isOk());
    }

    @Test
    @WithAnonymousUser
    void testListUsers_asAnonymous_shouldReturn401() throws Exception {
        mockMvc.perform(get("/api/v1/users"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "USER")
    void testDeleteUser_asUser_shouldReturn403() throws Exception {
        mockMvc.perform(delete("/api/v1/users/1"))
            .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void testDeleteUser_asAdmin_shouldSucceed() throws Exception {
        mockMvc.perform(delete("/api/v1/users/1"))
            .andExpect(status().isNoContent());
    }
}
```
```

## Tips

1. **Document authentication flow** — from request to token validation
2. **Create authorization matrix** — all endpoints with required roles
3. **Document tenant isolation** — how multi-tenancy is enforced
4. **Map data masking rules** — which fields, which roles
5. **Document audit logging** — what events are logged, retention policy
6. **Include security tests** — test unauthorized, forbidden, allowed scenarios
7. **Document CORS policy** — allowed origins, methods, headers
8. **Note security headers** — X-Frame-Options, CSP, HSTS

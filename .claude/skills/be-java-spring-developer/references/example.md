# Java Spring Boot Developer — Examples

Code examples referenced from [rules.md](rules.md).

---

## Entities

### Entity equals hashCode
```java
// Noncompliant — Lombok @EqualsAndHashCode breaks with null IDs and Hibernate proxies
@Entity
@Data // includes @EqualsAndHashCode — NEVER use on entities
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String email;
}

// Noncompliant — Lombok @EqualsAndHashCode(of = "id") still unsafe for null IDs
@Entity
@EqualsAndHashCode(of = "id")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
}

// Compliant — manual safe equals/hashCode on every @Entity
@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof User other)) return false;
        return id != null && Objects.equals(id, other.id);
    }

    @Override
    public int hashCode() {
        return id != null ? Objects.hashCode(id) : System.identityHashCode(this);
    }
}
```

**Why this pattern is safe:**
- `instanceof` (not `getClass()`) — works with Hibernate proxies
- `id != null` guard — two unsaved entities (both `null` id) are never accidentally equal
- Consistent after persist — once the id is assigned, equality is stable

### Entity without Lombok (Lombok-free projects)
```java
// Compliant — manual accessors and constructors when Lombok is not a project dependency
@Entity
@Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    protected User() {} // JPA requires no-arg constructor

    public User(String email) {
        this.email = email;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof User other)) return false;
        return id != null && Objects.equals(id, other.id);
    }

    @Override
    public int hashCode() {
        return id != null ? Objects.hashCode(id) : System.identityHashCode(this);
    }
}
```

---

## Data Access

### N+1 prevention
```java
// Noncompliant — lazy-loading traversal triggers N extra queries
List<Order> orders = orderRepository.findByCustomerId(customerId);
orders.forEach(order -> order.getItems().size()); // N extra queries!

// Noncompliant — FetchType.EAGER always loads items even when not needed
@OneToMany(mappedBy = "order", fetch = FetchType.EAGER)
private List<OrderItem> items;

// Noncompliant — @Fetch(FetchMode.SUBSELECT) loads ALL items for ALL orders into memory
@OneToMany(mappedBy = "order")
@Fetch(FetchMode.SUBSELECT)
private List<OrderItem> items;

// Compliant — load children in a separate query with full control
List<Order> orders = orderRepository.findByCustomerId(customerId);
List<Long> orderIds = orders.stream().map(Order::getId).toList();
List<OrderItem> items = orderItemRepository.findByOrderIdIn(orderIds);
Map<Long, List<OrderItem>> itemsByOrder = items.stream()
        .collect(Collectors.groupingBy(OrderItem::getOrderId));

// Compliant — @EntityGraph for single-parent lookup when children are always needed
@EntityGraph(attributePaths = {"items"})
Optional<Order> findWithItemsById(Long id);
```

---

## DTOs

### Java records vs Lombok for DTOs
```java
// Noncompliant — Lombok @Data for DTO
@Data
@AllArgsConstructor
public class CreateUserRequest {
    @NotBlank private String email;
    @NotBlank private String password;
    @NotBlank private String name;
}

// Compliant — Java record with Jakarta Bean Validation on components
public record CreateUserRequest(
        @NotBlank(message = "Email is required")
        @Email(message = "Must be a valid email address")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, message = "Password must be at least 8 characters")
        String password,

        @NotBlank(message = "Name is required")
        String name
) {}

// Compliant — response DTO as record
public record UserResponse(Long id, String email, String name, Instant createdAt) {}
```

---

## Code Quality

### Null-safe mapping
```java
// Noncompliant — getId().toString() without null check
public static UserResponse fromEntity(User user) {
    return new UserResponse(
            user.getId().toString(),  // NPE if id is null
            user.getEmail(),
            user.getName());
}

// Compliant — null-safe conversion
public static UserResponse fromEntity(User user) {
    if (user == null) {
        throw new IllegalArgumentException("User entity must not be null");
    }
    return new UserResponse(
            String.valueOf(user.getId()),
            user.getEmail(),
            user.getName());
}
```

---

## Architecture

### Constructor injection vs field injection
```java
// Noncompliant — field injection with @Autowired
@Service
public class UserServiceImpl implements UserService {
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;
}

// Compliant — constructor injection via @RequiredArgsConstructor
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
}
```

### RestClient vs RestTemplate
```java
// Noncompliant — RestTemplate (maintenance mode since Spring Framework 6.1)
@Service
public class PaymentClient {
    private final RestTemplate restTemplate;

    public PaymentResponse charge(PaymentRequest request) {
        return restTemplate.postForObject("/api/charges", request, PaymentResponse.class);
    }
}

// Compliant — RestClient (Spring Boot 3.2+)
@Service
public class PaymentClient {
    private final RestClient restClient;

    public PaymentResponse charge(PaymentRequest request) {
        return restClient.post()
                .uri("/api/charges")
                .body(request)
                .retrieve()
                .body(PaymentResponse.class);
    }
}
```

---

## Error Handling

### RestControllerAdvice with machine-readable error codes
```java
// Noncompliant — no machine-readable code, exposes internal details
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(Exception.class)
    public ResponseEntity<String> handleAll(Exception ex) {
        return ResponseEntity.status(500).body(ex.getMessage()); // leaks internals
    }
}

// Compliant — consistent error format with machine-readable codes
public record ErrorResponse(String code, String message, Instant timestamp) {}

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(OrderNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(OrderNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse("RESOURCE_NOT_FOUND", ex.getMessage(), Instant.now()));
    }

    @ExceptionHandler(DuplicateOrderException.class)
    public ResponseEntity<ErrorResponse> handleConflict(DuplicateOrderException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ErrorResponse("DUPLICATE_RESOURCE", ex.getMessage(), Instant.now()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex) {
        var message = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> e.getField() + ": " + e.getDefaultMessage())
                .collect(Collectors.joining(", "));
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse("VALIDATION_ERROR", message, Instant.now()));
    }
}
```

---

## Configuration

### ConfigurationProperties with Java records
```java
// Noncompliant — scattered @Value annotations
@Service
public class PaymentService {
    @Value("${payment.stripe.api-key}")
    private String apiKey;
    @Value("${payment.stripe.webhook-secret}")
    private String webhookSecret;
    @Value("${payment.stripe.timeout-ms}")
    private int timeoutMs;
}

// Compliant — @ConfigurationProperties with Java record for immutable config
@Validated
@ConfigurationProperties(prefix = "payment.stripe")
public record StripeProperties(
        @NotBlank String baseUrl,
        @NotBlank String apiKey,
        @NotBlank String webhookSecret,
        @Min(100) @Max(30000) int timeoutMs
) {}

// Usage — inject the record directly
@Service
@RequiredArgsConstructor
public class PaymentService {
    private final StripeProperties stripeProperties;
    private final RestClient restClient;

    public void charge(PaymentRequest request) {
        var client = restClient.mutate()
                .baseUrl(stripeProperties.baseUrl())
                .defaultHeader("Authorization", "Bearer " + stripeProperties.apiKey())
                .build();
        // ...
    }
}
```

---

## Pagination

### Pageable for list endpoints
```java
// Noncompliant — returns all results without pagination
@GetMapping("/api/v1/products")
public List<ProductResponse> getAllProducts() {
    return productRepository.findAll().stream()
            .map(ProductResponse::fromEntity)
            .toList();
}

// Compliant — paginated with Pageable
@GetMapping("/api/v1/products")
public Page<ProductResponse> getProducts(Pageable pageable) {
    return productRepository.findAll(pageable)
            .map(ProductResponse::fromEntity);
}

// Compliant — JPQL with Pageable (JPQL does not support LIMIT)
public interface ProductRepository extends JpaRepository<Product, Long> {
    @Query("SELECT p FROM Product p WHERE p.category = :category AND p.active = true")
    Page<Product> findActiveByCategory(@Param("category") String category, Pageable pageable);
}
```

---

## Security

### PreAuthorize with SecurityFilterChain
```java
// Noncompliant — no method-level authorization
@RestController
@RequestMapping("/api/v1/products")
public class ProductController {
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }
}

// Compliant — @PreAuthorize with role checks
@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a product")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }
}

// SecurityConfig — stateless JWT filter chain
@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(csrf -> csrf.disable()) // stateless JWT — no CSRF
                .sessionManagement(session -> session.sessionCreationPolicy(STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/v1/public/**").permitAll()
                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()))
                .build();
    }
}
```

---

## Testing

### WebMvcTest vs SpringBootTest
```java
// Noncompliant — @SpringBootTest for controller tests (loads full context, slow)
@SpringBootTest
class UserControllerTest {
    @Autowired MockMvc mockMvc;
    @MockitoBean UserService userService;
    // ...
}

// Compliant — @WebMvcTest (loads only web slice, fast and focused)
@WebMvcTest(UserController.class)
class UserControllerTest {
    @Autowired MockMvc mockMvc;
    @MockitoBean UserService userService;
    // ...
}
```

### @Mock vs @MockitoBean
```java
// Noncompliant — @Mock inside @SpringBootTest (bean not injected into Spring context)
@SpringBootTest
@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    @Mock UserRepository userRepository;  // NOT injected into Spring context
}

// Compliant — @MockitoBean in Spring test context
@WebMvcTest(UserController.class)
class UserControllerTest {
    @MockitoBean UserService userService;  // Replaces bean in Spring context
}

// Compliant — @Mock in pure unit test (no Spring context)
@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    @Mock UserRepository userRepository;
    @InjectMocks UserServiceImpl userService;
}
```

### Testcontainers vs H2
```java
// Noncompliant — H2 hides dialect differences and missing features
@DataJpaTest
class UserRepositoryTest {
    // Uses embedded H2 by default — PostgreSQL-specific features will silently fail
}

// Compliant — Testcontainers with @ServiceConnection (same engine as production)
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Testcontainers
class UserRepositoryTest {
    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:17-alpine");
}
```

### TestDataFactory
```java
// Compliant — factory with non-null IDs to prevent NPE in mappers
public final class TestDataFactory {

    private TestDataFactory() {}

    public static User user() {
        var user = new User();
        user.setId(1L);
        user.setEmail("test@example.com");
        user.setName("Test User");
        return user;
    }

    public static User user(Long id, String email) {
        var user = new User();
        user.setId(id);
        user.setEmail(email);
        user.setName("Test User");
        return user;
    }

    public static CreateUserRequest createUserRequest() {
        return new CreateUserRequest("new@example.com", "password123", "New User");
    }
}

// Usage in tests
@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    @Mock UserRepository userRepository;
    @InjectMocks UserServiceImpl userService;

    @Test
    @DisplayName("Should return user response when user exists")
    void findById_shouldReturnUser_whenExists() {
        var user = TestDataFactory.user();
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        var result = userService.findById(1L);

        assertThat(result.id()).isEqualTo(1L); // no NPE — ID is non-null
    }
}
```

### @Nested test grouping
```java
@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    @Mock UserRepository userRepository;
    @InjectMocks UserServiceImpl userService;

    @Nested
    @DisplayName("findById")
    class FindById {
        @Test
        @DisplayName("Should return user when found")
        void shouldReturnUser_whenFound() {
            var user = TestDataFactory.user();
            when(userRepository.findById(1L)).thenReturn(Optional.of(user));

            var result = userService.findById(1L);

            assertThat(result.email()).isEqualTo("test@example.com");
        }

        @Test
        @DisplayName("Should throw not found when user does not exist")
        void shouldThrowNotFound_whenNotExists() {
            when(userRepository.findById(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> userService.findById(99L))
                    .isInstanceOf(UserNotFoundException.class);
        }
    }
}
```

### @JsonTest for DTO serialization
```java
@JsonTest
class UserResponseTest {
    @Autowired JacksonTester<UserResponse> json;

    @Test
    @DisplayName("Should serialize user response without sensitive fields")
    void shouldSerialize() throws Exception {
        var response = new UserResponse(1L, "user@example.com", "Test User", Instant.parse("2025-01-01T00:00:00Z"));

        var result = json.write(response);

        assertThat(result).extractingJsonPathNumberValue("$.id").isEqualTo(1);
        assertThat(result).extractingJsonPathStringValue("$.email").isEqualTo("user@example.com");
        assertThat(result).doesNotHaveJsonPath("$.password");
    }
}
```

---

## Error Handling (additional patterns)

### RFC 9457 Problem Details for greenfield APIs
```java
// Compliant — ProblemDetail-based error handling (Spring Boot 3.0+)
// Enable in application.yml: spring.mvc.problemdetails.enabled=true

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(UserNotFoundException.class)
    public ProblemDetail handleNotFound(UserNotFoundException ex) {
        var problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        problem.setTitle("Resource Not Found");
        problem.setProperty("errorCode", "RESOURCE_NOT_FOUND");
        return problem;
    }

    @ExceptionHandler(DuplicateEmailException.class)
    public ProblemDetail handleConflict(DuplicateEmailException ex) {
        var problem = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
        problem.setTitle("Duplicate Resource");
        problem.setProperty("errorCode", "DUPLICATE_RESOURCE");
        return problem;
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
        var problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problem.setTitle("Validation Error");
        problem.setProperty("errorCode", "VALIDATION_ERROR");
        var fieldErrors = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> Map.of("field", e.getField(), "message", e.getDefaultMessage()))
                .toList();
        problem.setProperty("errors", fieldErrors);
        return problem;
    }
}
```

---

## Architecture (additional patterns)

### Sealed classes for error hierarchies
```java
// Compliant — sealed error hierarchy for domain exceptions
public sealed class OrderException extends RuntimeException
        permits OrderNotFoundException, DuplicateOrderException, OrderValidationException {

    private final String errorCode;

    protected OrderException(String message, String errorCode) {
        super(message);
        this.errorCode = errorCode;
    }

    public String getErrorCode() { return errorCode; }
}

public final class OrderNotFoundException extends OrderException {
    public OrderNotFoundException(Long id) {
        super("Order not found: " + id, "ORDER_NOT_FOUND");
    }
}

public final class DuplicateOrderException extends OrderException {
    public DuplicateOrderException(String reference) {
        super("Duplicate order reference: " + reference, "DUPLICATE_ORDER");
    }
}

public final class OrderValidationException extends OrderException {
    public OrderValidationException(String detail) {
        super("Order validation failed: " + detail, "ORDER_VALIDATION_ERROR");
    }
}

// Usage in @RestControllerAdvice — exhaustive handling via pattern matching
@ExceptionHandler(OrderException.class)
public ResponseEntity<ErrorResponse> handleOrderException(OrderException ex) {
    var status = switch (ex) {
        case OrderNotFoundException _ -> HttpStatus.NOT_FOUND;
        case DuplicateOrderException _ -> HttpStatus.CONFLICT;
        case OrderValidationException _ -> HttpStatus.UNPROCESSABLE_ENTITY;
    };
    return ResponseEntity.status(status)
            .body(new ErrorResponse(ex.getErrorCode(), ex.getMessage(), Instant.now()));
}
```

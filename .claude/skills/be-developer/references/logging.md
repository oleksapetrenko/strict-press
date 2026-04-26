# Logging and Monitoring Best Practices

Language-agnostic principles for effective logging, monitoring, and observability.

## Table of Contents

1. [Logging Fundamentals](#logging-fundamentals)
2. [Log Levels](#log-levels)
3. [Structured Logging](#structured-logging)
4. [What to Log](#what-to-log)
5. [Monitoring and Metrics](#monitoring-and-metrics)
6. [Alerting](#alerting)
7. [Distributed Tracing](#distributed-tracing)

## Logging Fundamentals

### Purpose of Logging

**Why we log:**
- **Debugging**: Understand what went wrong
- **Monitoring**: Track application health
- **Auditing**: Record security and business events
- **Analytics**: Understand user behavior and system performance
- **Compliance**: Meet regulatory requirements

### Log Destination

**Where logs should go:**

```
Development:
- Console output (stdout/stderr)
- Local files

Production:
- Centralized log aggregation (ELK, Splunk, CloudWatch, Datadog)
- Structured format (JSON)
- Separate error logs from access logs
- Rotate and archive logs
```

## Log Levels

### Standard Log Levels

**Use appropriate severity levels:**

```
FATAL/CRITICAL: Application crash, cannot continue
ERROR:          Error that needs attention (failed request, exception)
WARN:           Warning, unexpected but handled (deprecated API, slow query)
INFO:           Important application events (startup, shutdown, config)
DEBUG:          Detailed diagnostic information (function entry/exit)
TRACE:          Very detailed flow information (loop iterations)
```

### Level Guidelines

**FATAL/CRITICAL:**
```
- Database connection completely failed
- Unable to start server
- Out of memory errors
- Configuration errors preventing startup
```

**ERROR:**
```
- Failed to process request
- Unhandled exceptions
- Failed external API calls
- Database query failures
- Authentication failures
```

**WARN:**
```
- Slow database queries (>1s)
- API deprecation usage
- Configuration fallback to defaults
- Approaching rate limits
- Retry attempts
```

**INFO:**
```
- Application started/stopped
- Configuration loaded
- Database connection established
- User registration/login
- Important state changes
- Scheduled job execution
```

**DEBUG:**
```
- Function entry/exit
- Variable values
- Control flow details
- Query details
```

**TRACE:**
```
- Loop iterations
- Every step of algorithm
- All network requests/responses
```

### Environment-Based Logging

**Adjust log levels by environment:**

```
Development:
- Level: DEBUG or TRACE
- Destination: Console
- Format: Human-readable

Staging:
- Level: DEBUG
- Destination: Log aggregation
- Format: JSON

Production:
- Level: INFO (ERROR for high-traffic services)
- Destination: Log aggregation
- Format: JSON
- Sampling for high-volume logs
```

## Structured Logging

### JSON Format

**Use structured logs for parsing:**

```json
{
  "timestamp": "2024-01-15T10:30:00.123Z",
  "level": "ERROR",
  "message": "Failed to process payment",
  "service": "payment-service",
  "version": "1.2.3",
  "environment": "production",
  "requestId": "abc123xyz",
  "userId": "user_456",
  "error": {
    "message": "Payment gateway timeout",
    "stack": "Error: timeout\n  at processPayment...",
    "code": "GATEWAY_TIMEOUT"
  },
  "context": {
    "orderId": "order_789",
    "amount": 99.99,
    "currency": "USD",
    "paymentMethod": "credit_card"
  },
  "duration": 5234,
  "tags": ["payment", "timeout", "stripe"]
}
```

### Standard Fields

**Include consistent fields:**

```json
{
  // Core fields (always include)
  "timestamp": "ISO 8601 timestamp",
  "level": "Log level",
  "message": "Human-readable message",

  // Application context
  "service": "Service name",
  "version": "App version",
  "environment": "production/staging/dev",
  "hostname": "Server hostname",

  // Request context (for web requests)
  "requestId": "Unique request ID",
  "method": "HTTP method",
  "path": "Request path",
  "statusCode": "HTTP status",
  "duration": "Request duration (ms)",
  "ip": "Client IP",
  "userAgent": "User agent",

  // User context (when authenticated)
  "userId": "User ID",
  "userEmail": "User email",
  "userRole": "User role",

  // Error context (for errors)
  "error": {
    "message": "Error message",
    "stack": "Stack trace",
    "code": "Error code"
  },

  // Business context (domain-specific)
  "context": {
    // Add relevant business data
  }
}
```

### Correlation IDs

**Track requests across services:**

```
Request ID (x-request-id):
- Generate unique ID for each request
- Pass through all services
- Include in all logs for that request
- Return in response headers
- Use for debugging and tracing

Correlation ID (x-correlation-id):
- Track related requests across system
- Example: Order placement → Payment → Inventory → Shipping
- All services log same correlation ID
- Helps trace business workflows
```

## What to Log

### Application Events

**Log important events:**

```
✓ Application startup/shutdown
✓ Configuration changes
✓ Database connections/disconnections
✓ Scheduled job execution
✓ Feature flag changes
✓ Cache hits/misses (sampled)
✓ Background task completion
```

### HTTP Requests

**Log request/response:**

```json
{
  "level": "INFO",
  "message": "HTTP request",
  "method": "POST",
  "path": "/api/users",
  "statusCode": 201,
  "duration": 145,
  "requestId": "abc123",
  "userId": "user_456",
  "userAgent": "Mozilla/5.0...",
  "ip": "192.168.1.1"
}
```

### Business Events

**Log business-critical actions:**

```
✓ User registration/login/logout
✓ Password changes/resets
✓ Resource creation/modification/deletion
✓ Payment processing
✓ Order placement
✓ Permission changes
✓ Data exports
✓ Admin actions
```

### Performance Metrics

**Log performance data:**

```json
{
  "level": "INFO",
  "message": "Database query",
  "query": "SELECT * FROM users WHERE id = ?",
  "duration": 23,
  "rows": 1,
  "slow": false
}

{
  "level": "WARN",
  "message": "Slow database query",
  "query": "SELECT * FROM logs WHERE ...",
  "duration": 1534,
  "slow": true,
  "threshold": 1000
}
```

### Errors and Exceptions

**Log errors with context:**

```json
{
  "level": "ERROR",
  "message": "Failed to send email",
  "error": {
    "message": "SMTP connection failed",
    "code": "ECONNREFUSED",
    "stack": "Error: SMTP connection...\n  at sendEmail..."
  },
  "context": {
    "recipient": "user@example.com",
    "template": "welcome_email",
    "attempt": 3
  },
  "requestId": "abc123"
}
```

### What NOT to Log

**Never log sensitive data:**

```
✗ Passwords (plaintext or hashed)
✗ Credit card numbers
✗ Social security numbers
✗ API keys/secrets
✗ Session tokens
✗ Private keys
✗ Personal health information
✗ Full request/response bodies (may contain passwords)

If you must log sensitive fields:
- Mask: **** 1234 (last 4 digits)
- Hash: sha256(value)
- Redact: [REDACTED]
```

## Monitoring and Metrics

### Application Metrics

**Track key metrics:**

```
Performance:
- Request rate (req/sec)
- Response time (p50, p95, p99)
- Error rate (%)
- Throughput (bytes/sec)

Resources:
- CPU usage (%)
- Memory usage (%)
- Disk I/O
- Network I/O

Business:
- Active users
- Registrations
- Orders
- Revenue
```

### Health Checks

**Implement health endpoints:**

```
GET /health/live
Purpose: Is the application running?
Response:
{
  "status": "up",
  "timestamp": "2024-01-15T10:30:00Z"
}

GET /health/ready
Purpose: Is the application ready to serve traffic?
Response:
{
  "status": "ready",
  "checks": {
    "database": "up",
    "cache": "up",
    "external_api": "up"
  }
}
```

### Custom Metrics

**Track business-specific metrics:**

```
Counters:
- Total requests
- Total errors
- Total orders
- Total registrations

Gauges:
- Active connections
- Queue length
- Memory usage
- Active sessions

Histograms:
- Request duration
- Response size
- Database query time

Summaries:
- Request latency percentiles
- Request rate over time
```

### APM (Application Performance Monitoring)

**Use APM tools:**

```
Tools:
- New Relic
- Datadog APM
- Dynatrace
- AppDynamics
- Elastic APM

Features:
- Request tracing
- Error tracking
- Performance profiling
- Database query analysis
- External service monitoring
```

## Alerting

### Alert Strategy

**When to alert:**

```
Critical (Page immediately):
- Application down
- Error rate spike (>5%)
- Database connection lost
- Payment processing failing
- Security breach detected

Warning (Notify during business hours):
- High error rate (2-5%)
- Slow response times (>2s p95)
- Disk space low (<20%)
- High memory usage (>85%)
- Rate limit approaching

Info (Monitor, no immediate action):
- Deployment completed
- Scheduled maintenance
- Normal traffic spikes
```

### Alert Best Practices

**Effective alerting:**

```
✓ Actionable: Alert should lead to action
✓ Specific: Clear what's wrong and where
✓ Timely: Alert when human intervention is needed
✓ Avoid alert fatigue: Don't alert on normal variance
✓ Include context: Links to dashboards, runbooks
✓ Set appropriate thresholds: Based on SLOs
✓ Escalation policy: Who to notify and when
```

### Alert Format

**Include necessary information:**

```
Alert: High Error Rate in Payment Service

Severity: Critical
Service: payment-service
Environment: production
Metric: error_rate
Current Value: 8.3%
Threshold: 5%
Duration: 5 minutes

Details:
- 245 errors in last 5 minutes
- Most common: GATEWAY_TIMEOUT (78%)
- Affected regions: us-east-1

Links:
- Dashboard: https://...
- Logs: https://...
- Runbook: https://wiki../payment-service-errors

Actions:
1. Check Stripe API status
2. Review recent deployments
3. Escalate to on-call if not resolved in 15min
```

## Distributed Tracing

### Trace Context

**Propagate trace information:**

```http
# Incoming request
GET /api/orders/123
x-trace-id: abc123xyz
x-span-id: span456
x-parent-span-id: span789

# Outgoing request to another service
GET /api/inventory/check
x-trace-id: abc123xyz
x-span-id: span101
x-parent-span-id: span456
```

### Trace Structure

**Organize traces hierarchically:**

```
Trace: abc123xyz (Order Placement)
├── Span: API Gateway (50ms)
│   └── Span: Order Service (180ms)
│       ├── Span: Validate Order (10ms)
│       ├── Span: Check Inventory (45ms)
│       │   └── Span: Database Query (12ms)
│       ├── Span: Process Payment (120ms)
│       │   └── Span: Stripe API (115ms)
│       └── Span: Send Confirmation Email (35ms)
└── Total Duration: 230ms
```

### Tracing Tools

**Use distributed tracing systems:**

```
- Jaeger
- Zipkin
- AWS X-Ray
- Google Cloud Trace
- Datadog APM
- New Relic
```

## Log Management

### Log Rotation

**Manage log file size:**

```
Strategies:
- Size-based: Rotate when file reaches 100MB
- Time-based: Rotate daily
- Compression: Gzip old logs
- Retention: Keep 30 days, then delete
- Archive: Move to cold storage after 90 days
```

### Log Aggregation

**Centralize logs:**

```
Benefits:
- Search across all services
- Correlate related logs
- Visualize patterns
- Set up alerts
- Long-term analysis

Popular stacks:
- ELK (Elasticsearch, Logstash, Kibana)
- EFK (Elasticsearch, Fluentd, Kibana)
- Splunk
- Datadog Logs
- CloudWatch Logs (AWS)
- Cloud Logging (Google Cloud)
```

### Log Sampling

**Handle high-volume logs:**

```
Strategy 1: Sample by rate
- Log 1% of successful requests
- Log 100% of errors

Strategy 2: Sample by threshold
- Log all requests >1s
- Log all errors

Strategy 3: Adaptive sampling
- Increase sampling during incidents
- Decrease during normal operation
```

## Best Practices Summary

1. **Use appropriate log levels** (ERROR, WARN, INFO, DEBUG)
2. **Log in structured format** (JSON)
3. **Include request IDs** for correlation
4. **Never log sensitive data** (passwords, tokens, PII)
5. **Log errors with full context** (stack trace, request data)
6. **Use centralized log aggregation**
7. **Implement health check endpoints**
8. **Track key performance metrics**
9. **Set up meaningful alerts** (avoid alert fatigue)
10. **Use distributed tracing** for microservices
11. **Rotate and archive logs** appropriately
12. **Sample high-volume logs** to reduce costs
13. **Log business events** for analytics
14. **Include correlation IDs** across services
15. **Monitor error rates and latency**
16. **Create runbooks** for common issues
17. **Test your alerts** and logging
18. **Review logs regularly** for patterns
19. **Optimize log volume** vs. information
20. **Make logs searchable** and queryable

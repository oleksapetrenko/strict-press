# Logging & Observability

## Contents
- [Logging Standards](#logging-standards)
- [Structured Logging](#structured-logging)
- [Correlation IDs](#correlation-ids)
- [Context in Logs](#context-in-logs)
- [Sensitive Data Protection](#sensitive-data-protection)
- [Monitoring & Observability](#monitoring--observability)
- [Health Check Endpoints](#health-check-endpoints)
- [Alerts](#alerts)
- [Observability Best Practices](#observability-best-practices)

---

## Logging Standards

**Check:**
- [ ] Appropriate log levels used
- [ ] Structured logging implemented
- [ ] Request/correlation IDs included
- [ ] Sufficient context for debugging
- [ ] No sensitive data in logs

**Log Levels:**
- **ERROR**: System failures, unrecoverable errors
- **WARN**: Recoverable issues, degraded functionality
- **INFO**: Important business events, system state changes
- **DEBUG**: Detailed diagnostic information

**Red Flags:**
- All logs at INFO level
- Insufficient context
- Sensitive data logged
- Excessive logging (performance impact)

---

## Structured Logging

**Check:**
- [ ] Logs are structured (JSON format for production)
- [ ] Consistent log format across application
- [ ] Searchable/filterable log data

**Bad (Unstructured):**
```
console.log('User login failed for ' + email + ' at ' + timestamp);
```

**Good (Structured):**
```
logger.info('User login failed', {
  event: 'login_failure',
  email: email,
  timestamp: currentTimestamp,
  ipAddress: request.ipAddress,
  userAgent: request.userAgent
})
```

---

## Correlation IDs

**Check:**
- [ ] Request/correlation IDs in logs
- [ ] IDs propagated across services
- [ ] Tracing enabled for distributed systems

**Example:**
```
// Generate correlation ID for each request
function handleRequest(request, response) {
  request.id = generateUUID()
  response.setHeader('X-Request-ID', request.id)

  logger.info('Processing request', {
    requestId: request.id,
    method: request.method,
    path: request.path
  })
}
```

---

## Context in Logs

**Check:**
- [ ] Logs include relevant context
- [ ] Error logs include stack traces
- [ ] Business context included where relevant

**Insufficient:**
```
logger.error('Database error');
```

**Good:**
```
logger.error('Database query failed', {
  error: error.message,
  stack: error.stack,
  query: 'SELECT * FROM users',
  userId: userId,
  duration: queryDuration
})
```

---

## Sensitive Data Protection

**Critical - Never log:**
- [ ] No passwords in logs
- [ ] No API keys/tokens in logs
- [ ] No credit card numbers in logs
- [ ] No PII in logs (unless required and encrypted)
- [ ] No session IDs in logs

**Bad:**
```
logger.debug('Request', { headers: request.headers })  // May contain tokens
logger.info('User data', { user })  // May contain sensitive fields
```

**Good:**
```
logger.debug('Request', {
  headers: sanitizeHeaders(request.headers)
})

logger.info('User action', {
  userId: user.id,  // OK
  email: user.email  // OK
  // password: NEVER
})
```

---

## Monitoring & Observability

**Check:**
- [ ] Key metrics monitored
- [ ] Alerts configured on critical metrics
- [ ] Health check endpoints implemented
- [ ] System observable (logs, metrics, traces)

**Key Metrics:**
- Latency (request duration)
- Error rate
- Throughput (requests per second)
- Resource usage (CPU, memory, disk)

---

## Health Check Endpoints

**Check:**
- [ ] Health check endpoint exists
- [ ] Checks critical dependencies
- [ ] Returns appropriate status codes

**Example:**
```
GET /health:
  checks = {
    database: checkDatabase(),
    cache: checkCache(),
    externalApi: checkExternalApi()
  }

  isHealthy = all checks are healthy

  response.status = isHealthy ? 200 : 503
  response.body = {
    status: isHealthy ? 'healthy' : 'unhealthy',
    checks: checks,
    timestamp: currentTimestamp
  }
```

---

## Alerts

**Check:**
- [ ] Alerts on critical metrics
- [ ] Alert thresholds defined
- [ ] Alerts actionable

**Alert examples:**
- Error rate > 5%
- P95 latency > 1000ms
- Database connection pool exhausted
- Disk usage > 80%

**Red Flags:**
- No alerts configured
- Alert fatigue (too many false positives)
- Non-actionable alerts

---

## Observability Best Practices

**The Three Pillars:**
1. **Logs**: What happened (events)
2. **Metrics**: How much/how many (numbers)
3. **Traces**: Flow through system (distributed)

**Check:**
- [ ] Logs provide event details
- [ ] Metrics tracked and graphed
- [ ] Distributed tracing for microservices

**Tools examples:**
- Logs: ELK, Splunk, CloudWatch
- Metrics: Prometheus, Datadog, Grafana
- Traces: Jaeger, Zipkin, OpenTelemetry

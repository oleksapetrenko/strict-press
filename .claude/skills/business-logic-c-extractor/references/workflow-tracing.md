# Workflow Tracing Guide

## Overview

This guide provides techniques for documenting business logic workflows in C codebases.

## Workflow Documentation Pattern

### Workflow: Drug Search

**Entry Point**: [`drugsrch():LINE`](src/lib/valndc.c#L388)

**Trigger**: User enters drug name or NDC in search field

**Flow Diagram**:

```mermaid
sequenceDiagram
    actor User
    participant UI as ncurses UI
    participant Search as drugsrch()
    participant Validate as validate_ndc()
    participant DB as C-Tree DRUG
    participant Cache as drug_cache

    User->>UI: Enter "ASPIRIN"
    UI->>Search: drugsrch("ASPIRIN", &result)

    Search->>Validate: validate_input("ASPIRIN")
    Validate-->>Search: OK

    Search->>Cache: check_cache("ASPIRIN")
    Cache-->>Search: NULL (not cached)

    Search->>DB: DBGTEQ(DRUG, key=2, "ASPIRIN")
    activate DB
    DB-->>Search: Record found
    deactivate DB

    Search->>Search: Filter inactive (status!='I')
    Search->>Cache: cache_result(record)
    Search-->>UI: Return record
    UI-->>User: Display results
```

**Steps**:

1. **Input Validation** ([`validate_input():LINE`](src/lib/validate.c#L50))
   - Check string length (max 30 chars)
   - Remove leading/trailing whitespace
   - Convert to uppercase
   - Return: 0=valid, -1=invalid

2. **Cache Lookup** ([`check_cache():LINE`](src/lib/cache.c#L120))
   - Hash search term
   - Lookup in memory cache
   - Return: pointer to cached record or NULL

3. **Database Search** ([`drugsrch():LINE`](src/lib/valndc.c#L388))
   ```c
   strcpy(dru.drugname, search_term);
   DBGTEQ(DRUG_FILE, 2, &dru);  // Key 2 = drugname
   ```
   - Use drugname index (Key 2)
   - Sequential scan of matching records
   - Filter: status == 'A' (active only)
   - Stop at first match or end of prefix

4. **Result Filtering** ([`filter_results():LINE`](src/lib/valndc.c#L450))
   - Skip inactive drugs (status == 'I')
   - Skip compound-only drugs (if not compound search)
   - Skip drugs with missing NDC

5. **Cache Update** ([`cache_result():LINE`](src/lib/cache.c#L200))
   - Store result in memory cache
   - TTL: 5 minutes
   - LRU eviction

6. **Return Result**
   - Return: 0=found, -1=not found, -2=error
   - Output: populated DRU_REC struct

**Error Paths**:

- Invalid input → Return -1, display error message
- Database error → Return -2, log error, display generic message
- No results → Return -1, display "No matching drugs"
- Multiple matches → Display selection list

**Performance**: O(log N + M) where M = number of matching drugs

## Flowchart Pattern

### Flowchart: Order Processing

```mermaid
flowchart TB
    Start([Receive Order]) --> ValidateOrder{"Valid
    Order?"}

    ValidateOrder -->|No| ErrorInvalid["Log Error
    Return -1"]
    ValidateOrder -->|Yes| CheckInventory{"Inventory
    Available?"}

    CheckInventory -->|No| ErrorStock["Update Status=OUT_OF_STOCK
    Notify User"]
    CheckInventory -->|Yes| CheckPrice{"Price
    Valid?"}

    CheckPrice -->|No| UpdatePrice[Fetch Current Price]
    UpdatePrice --> CheckPrice

    CheckPrice -->|Yes| CalculateTotal[Calculate Total]
    CalculateTotal --> CheckPayment{"Payment
    Approved?"}

    CheckPayment -->|No| ErrorPayment["Update Status=PAYMENT_FAILED
    Log Audit"]
    CheckPayment -->|Yes| CreateRecord[Write to ORDER file]

    CreateRecord --> UpdateInventory[Decrement Inventory]
    UpdateInventory --> LogAudit[Log Audit Event]
    LogAudit --> SendNotification[Queue Notification]
    SendNotification --> Success["Update Status=CONFIRMED
    Return 0"]

    ErrorInvalid --> End([End])
    ErrorStock --> End
    ErrorPayment --> End
    Success --> End

    style Start fill:#e1f5ff
    style Success fill:#c8e6c9
    style ErrorInvalid fill:#ffcdd2
    style ErrorStock fill:#ffcdd2
    style ErrorPayment fill:#ffcdd2
```

**Decision Points**:

1. **Valid Order?**
   - Check: customer exists, item exists, quantity > 0
   - Implementation: [`validate_order():LINE`](src/lib/validate.c#L200)

2. **Inventory Available?**
   - Check: current_stock >= quantity
   - Implementation: [`check_inventory():LINE`](src/lib/inventory.c#L150)

3. **Price Valid?**
   - Check: price > 0 and price updated within 24 hours
   - Implementation: [`check_price():LINE`](src/lib/pricing.c#L80)

4. **Payment Approved?**
   - External API call to payment gateway
   - Implementation: [`process_payment():LINE`](src/lib/payment.c#L300)

## State Machine Pattern

### State Machine: Order Status

```mermaid
stateDiagram-v2
    [*] --> Draft: create_order()

    Draft --> Submitted: submit_order()
    Draft --> Cancelled: cancel_order()

    Submitted --> Processing: begin_processing()
    Submitted --> Cancelled: cancel_order()

    Processing --> Shipped: ship_order()
    Processing --> Failed: processing_error()

    Shipped --> Delivered: confirm_delivery()
    Shipped --> Returned: initiate_return()

    Delivered --> [*]
    Cancelled --> [*]
    Failed --> [*]

    Returned --> Refunded: process_refund()
    Refunded --> [*]

    note right of Processing
        Background process
        timeout: 30 minutes
    end note

    note right of Shipped
        Tracking number
        generated here
    end note
```

**States**:

| State | Value | Description | Transitions |
|-------|-------|-------------|-------------|
| Draft | 'D' | Initial state | → Submitted, Cancelled |
| Submitted | 'S' | Awaiting processing | → Processing, Cancelled |
| Processing | 'P' | Being fulfilled | → Shipped, Failed |
| Shipped | 'H' | In transit | → Delivered, Returned |
| Delivered | 'X' | Complete | (terminal) |
| Cancelled | 'C' | Cancelled by user | (terminal) |
| Failed | 'F' | Error occurred | (terminal) |
| Returned | 'R' | Customer returned | → Refunded |
| Refunded | 'M' | Money returned | (terminal) |

**State Transitions**:

```c
int transition_order_state(ORDER_REC *order, char new_state) {
    // Validate state transition
    if (!is_valid_transition(order->status, new_state)) {
        logerr("Invalid transition: %c -> %c", order->status, new_state);
        return -1;
    }

    // Update state
    order->status = new_state;
    order->status_timestamp = time(NULL);

    // Write to database
    DBUPDATE(ORDER_FILE, order);

    // Log audit event
    log_audit_event("ORDER_STATUS_CHANGE", order->cskey, new_state);

    return 0;
}
```

## Integration Points

### Integration: Background Process Communication

**Mechanism**: Named Pipe (FIFO)

**Pipe Location**: `/tmp/rx30_pipe`

**Message Format**:
```c
typedef struct {
    char   command[8];    /* "INVOICE", "REFILL", "AUDIT" */
    long   record_id;     /* CSKEY of affected record */
    long   timestamp;     /* Unix timestamp */
    char   data[256];     /* Command-specific data */
} PIPE_MESSAGE;
```

**Write to Pipe**:
```c
int send_to_background(const char *command, long record_id) {
    int fd = open("/tmp/rx30_pipe", O_WRONLY | O_NONBLOCK);
    if (fd < 0) {
        logerr("Failed to open pipe");
        return -1;
    }

    PIPE_MESSAGE msg;
    memset(&msg, 0, sizeof(msg));
    strncpy(msg.command, command, sizeof(msg.command)-1);
    msg.record_id = record_id;
    msg.timestamp = time(NULL);

    if (write(fd, &msg, sizeof(msg)) != sizeof(msg)) {
        logerr("Failed to write to pipe");
        close(fd);
        return -1;
    }

    close(fd);
    return 0;
}
```

**Read from Pipe** (background process):
```c
void process_messages(void) {
    int fd = open("/tmp/rx30_pipe", O_RDONLY);
    PIPE_MESSAGE msg;

    while (1) {
        if (read(fd, &msg, sizeof(msg)) == sizeof(msg)) {
            if (strcmp(msg.command, "INVOICE") == 0) {
                process_invoice(msg.record_id);
            } else if (strcmp(msg.command, "REFILL") == 0) {
                process_refill(msg.record_id);
            }
        }
    }
}
```

**Error Handling**:
- Pipe full: Retry with exponential backoff
- Pipe broken: Recreate pipe and reconnect
- Invalid message: Log and discard

## Tips

1. **Use sequence diagrams** for multi-component workflows
2. **Use flowcharts** for branching decision logic
3. **Use state machines** for entity lifecycle
4. **Document all decision points** with conditions
5. **Show error paths** explicitly
6. **Include timing** (timeouts, delays)
7. **Document external calls** (APIs, files, pipes)
8. **Note performance** (complexity, expected duration)

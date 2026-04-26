# C Code Analysis Guide

## Overview

This guide provides techniques for analyzing and documenting C codebases, particularly legacy systems.

## Code Discovery

### Find Functions

```bash
# Find function definitions
rg "^[a-zA-Z_][a-zA-Z0-9_]*\s*\(" --include="*.c" -A 5

# Find specific function
rg "function_name\s*\(" --include="*.c" -B 2 -A 10

# Find function declarations (headers)
rg "^[a-zA-Z_][a-zA-Z0-9_]*\s*\(" --include="*.h"
```

### Find Structs

```bash
# Find struct definitions
rg "^typedef struct|^struct [a-zA-Z_]" --include="*.h" -A 20

# Find struct usage
rg "struct struct_name" --include="*.c"
```

### Find Global Variables

```bash
# Find global variable definitions
rg "^[a-zA-Z_][a-zA-Z0-9_]*\s+[a-zA-Z_]" --include="*.c" | head -50

# Find extern declarations
rg "^extern " --include="*.h"
```

### Find Macros

```bash
# Find #define macros
rg "^#define\s+" --include="*.h"

# Find conditional compilation
rg "^#if|^#ifdef|^#ifndef" --include="*.[ch]"
```

## Function Documentation Pattern

#### Function: function_name

**File**: [`filename.c:LINE`](path/to/filename.c#LLINE)

**Signature**:
```c
int function_name(char *param1, int param2);
```

**Purpose**: Brief description of what this function does

**Parameters**:
- `param1` (char *) — Description, can be NULL
- `param2` (int) — Description, range: 0-100

**Returns**:
- `0` — Success
- `-1` — Error (sets errno)
- `>0` — Count of items processed

**Called By**:
- [`caller1():LINE`](path/to/file.c#LLINE)
- [`caller2():LINE`](path/to/file2.c#LLINE)

**Calls**:
- `strcpy()` — Standard library
- [`helper_func():LINE`](path/to/file.c#LLINE)

**Global State**:
- Reads: `global_config`
- Writes: `error_buffer`

**Memory Management**:
- Allocates: buffer of `param2 * sizeof(struct)` bytes
- Caller must free: returned pointer

**Error Handling**:
- Returns -1 on error
- Sets `errno` to EINVAL for invalid parameters
- Logs errors to `error_log`

**Thread Safety**: Not thread-safe (uses global buffer)

**Notes**:
- Buffer overflow risk if param2 > MAX_SIZE
- Assumes param1 is null-terminated

## Call Graph Diagram

### Function Call Graph

```mermaid
graph TB
    main["main
    main.c:45"] --> init["init_system
    init.c:120"]
    main --> process["process_data
    process.c:80"]

    init --> load_config["load_config
    config.c:55"]
    init --> open_db["open_database
    db.c:200"]

    process --> validate["validate_input
    validate.c:30"]
    process --> save["save_record
    db.c:350"]

    validate --> check_len["check_length
    validate.c:95"]
    validate --> check_fmt["check_format
    validate.c:110"]

    save --> write_db["db_write
    db.c:400"]
    save --> log_audit["log_audit
    audit.c:150"]

    style main fill:#e1f5ff,stroke:#0066cc
    style process fill:#fff9c4,stroke:#f57f17
    style save fill:#c8e6c9,stroke:#2e7d32
```

## Memory Management Patterns

### Memory Allocation Pattern

**Pattern**: Allocate-Copy-Return

```c
char* create_buffer(const char *source) {
    size_t len = strlen(source);
    char *buffer = malloc(len + 1);  // +1 for null terminator
    if (!buffer) {
        logerr("malloc failed");
        return NULL;
    }
    strcpy(buffer, source);
    return buffer;  // Caller must free
}
```

**Risk Assessment**:
- No overflow protection in strcpy
- Checks malloc return value
- No size limit enforcement
- Caller responsibility documented

**Recommendation**: Use strncpy with explicit size check

## Buffer Overflow Analysis

### Buffer Overflow Risks

#### Risk: Unbounded strcpy

**Location**: [`process.c:145`](src/process.c#L145)

```c
char buffer[256];
strcpy(buffer, user_input);  // RISK: No size check
```

**Risk Level**: HIGH

**Trigger**: user_input longer than 255 characters

**Impact**: Stack buffer overflow, potential code execution

**Mitigation**: Use `strncpy(buffer, user_input, sizeof(buffer)-1)`

---

#### Risk: sprintf without bounds

**Location**: [`format.c:88`](src/format.c#L88)

```c
char msg[100];
sprintf(msg, "Error: %s at line %d", error_text, line_num);  // RISK
```

**Risk Level**: MEDIUM

**Trigger**: error_text longer than ~80 characters

**Mitigation**: Use `snprintf(msg, sizeof(msg), ...)`

## Static/Global Variables

### Global Variable: global_config

**File**: [`config.c:25`](src/config.c#L25)

**Definition**:
```c
static struct config_t global_config = {
    .max_connections = 100,
    .timeout = 30,
    .debug_mode = 0
};
```

**Type**: `struct config_t`

**Scope**: File-static (not visible outside config.c)

**Initialized**: At compile-time with defaults

**Modified By**:
- [`load_config():LINE`](src/config.c#L50) — Loads from file
- [`set_debug():LINE`](src/config.c#L200) — Runtime toggle

**Read By**:
- [`get_timeout():LINE`](src/config.c#L180)
- [`check_limits():LINE`](src/validate.c#L30)

**Thread Safety**: Read-only after initialization (thread-safe)

**Notes**: Immutable after load_config() completes

## Include Dependency Map

### Include Dependencies

```mermaid
graph TB
    main_c["main.c"] --> config_h["config.h"]
    main_c --> process_h["process.h"]
    main_c --> db_h["db.h"]

    process_c["process.c"] --> process_h
    process_c --> validate_h["validate.h"]
    process_c --> db_h

    db_c["db.c"] --> db_h
    db_c --> ctree_h["ctree.h"]

    config_h --> common_h["common.h"]
    process_h --> common_h
    db_h --> common_h

    common_h --> stdio["stdio.h"]
    common_h --> stdlib["stdlib.h"]
    common_h --> string["string.h"]

    style main_c fill:#e1f5ff
    style process_c fill:#e1f5ff
    style db_c fill:#e1f5ff
    style common_h fill:#fff9c4
```

**Key Headers**:
- `common.h` — Shared types, macros, constants
- `config.h` — Configuration struct and functions
- `db.h` — Database access layer
- `ctree.h` — C-Tree ISAM library (external)

**Include Order**: Standard headers → External libs → Project headers

## Macro Documentation

### Macro: MAX_BUFFER_SIZE

**File**: [`common.h:15`](src/h/common.h#L15)

**Definition**:
```c
#define MAX_BUFFER_SIZE 4096
```

**Purpose**: Maximum size for temporary buffers

**Used By**:
- All file I/O operations
- Network packet buffers
- String formatting functions

**Notes**: Changing this requires recompile

---

### Conditional Macro: DEBUG_BUILD

**File**: [`common.h:8`](src/h/common.h#L8)

**Definition**:
```c
#ifdef DEBUG_BUILD
    #define DEBUG_LOG(msg) fprintf(stderr, "DEBUG: %s\n", msg)
#else
    #define DEBUG_LOG(msg) do {} while(0)
#endif
```

**Purpose**: Enable/disable debug logging

**Set By**: Compile flag `-DDEBUG_BUILD`

**Build Variants**:
- Debug build: `make DEBUG=1` — enables debug logging
- Release build: `make` — no debug output

**Performance Impact**: None in release (optimized away)

## Tips

1. **Start with main()** — trace from entry point outward
2. **Document function signatures** — parameters, return values, side effects
3. **Note memory patterns** — who allocates, who frees
4. **Identify buffer risks** — strcpy, sprintf, gets
5. **Map global state** — static variables, extern declarations
6. **Document macros** — especially conditional compilation
7. **Check thread safety** — global variables, static buffers
8. **Note OS dependencies** — platform-specific code paths

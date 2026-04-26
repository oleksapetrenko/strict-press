# Struct Documentation Guide

## Overview

This guide provides patterns for documenting C struct definitions.

## Struct Discovery

```bash
# Find struct definitions
rg "^typedef struct|^struct [a-zA-Z_]" --include="*.h" -A 20

# Find struct usage
rg "struct struct_name" --include="*.c" | head -20
```

## Struct Documentation Pattern

### Struct: DRU_REC

**File**: [`rx30.h:1344`](src/h/rx30.h#L1344)

**Purpose**: Drug record structure (maps to DRUG C-Tree file)

**Definition**:
```c
typedef struct {
    long   cskey;          /* Unique drug ID */
    char   ndc[12];        /* NDC code (11 digits + null) */
    char   drugname[31];   /* Drug name */
    char   strength[16];   /* Strength (e.g., "500MG") */
    char   unit[8];        /* Unit (MG, ML, etc.) */
    char   mfg[7];         /* Manufacturer code */
    double price;          /* AWP price */
    char   status;         /* A=Active, I=Inactive */
    char   dea;            /* DEA schedule: 2-5, blank=non-controlled */
    char   compound;       /* Y=Compound, N=Regular */
    char   _pad[10];       /* Padding for alignment */
} DRU_REC;
```

**Size**: 512 bytes (aligned)

**Fields**:

| Field | Type | Size | Offset | Range/Values | Purpose | Nullable |
|-------|------|------|--------|--------------|---------|----------|
| cskey | long | 4 | 0 | 1-2147483647 | Unique ID | NO |
| ndc | char[12] | 12 | 4 | 11 digits | NDC code | NO |
| drugname | char[31] | 31 | 16 | Any text | Drug name | NO |
| strength | char[16] | 16 | 47 | Numeric + unit | Dosage | YES |
| unit | char[8] | 8 | 63 | MG, ML, etc. | Unit of measure | YES |
| mfg | char[7] | 7 | 71 | Uppercase | Manufacturer | YES |
| price | double | 8 | 78 | 0.01-99999.99 | AWP price | NO |
| status | char | 1 | 86 | A, I | Active/Inactive | NO |
| dea | char | 1 | 87 | 2, 3, 4, 5, ' ' | DEA schedule | YES |
| compound | char | 1 | 88 | Y, N | Compound flag | NO |

**Used By**:
- [`drugsrch():LINE`](src/lib/valndc.c#L388) — Drug search
- [`get_drug():LINE`](src/lib/getfiles.c#L279) — Direct lookup
- [`save_drug():LINE`](src/lib/putfiles.c#L150) — Save changes

**C-Tree Mapping**: DRUG file ([`files.c:2139`](src/lib/files.c#L2139))

**Notes**:
- NDC format: 11 digits (5-4-2 format collapsed)
- DEA values: 2=C-II, 3=C-III, 4=C-IV, 5=C-V, blank=non-controlled
- Compound drugs have special handling in billing

## Nested Structs

### Struct: PATIENT_REC

**Definition**:
```c
typedef struct {
    long     cskey;
    char     lastname[31];
    char     firstname[31];
    DATE     dob;              /* Nested struct */
    ADDRESS  address;          /* Nested struct */
    INSURANCE insurance[4];    /* Array of structs */
    char     status;
} PATIENT_REC;
```

**Nested Types**:

#### DATE
```c
typedef struct {
    short year;   /* 1900-2099 */
    char  month;  /* 1-12 */
    char  day;    /* 1-31 */
} DATE;
```

#### ADDRESS
```c
typedef struct {
    char street1[41];
    char street2[41];
    char city[31];
    char state[3];    /* 2-letter + null */
    char zip[11];     /* 5 or 9 digit */
} ADDRESS;
```

#### INSURANCE
```c
typedef struct {
    char  carrier_name[31];
    char  group_number[21];
    char  member_id[21];
    char  relationship;  /* S=Self, C=Child, O=Other */
    DATE  effective_date;
    DATE  term_date;
} INSURANCE;
```

**Total Size**: 1024 bytes

## Struct Relationships

### Struct Dependencies

```mermaid
classDiagram
    class PATIENT_REC {
        +long cskey
        +char lastname[31]
        +DATE dob
        +ADDRESS address
        +INSURANCE insurance[4]
    }

    class DATE {
        +short year
        +char month
        +char day
    }

    class ADDRESS {
        +char street1[41]
        +char city[31]
        +char state[3]
        +char zip[11]
    }

    class INSURANCE {
        +char carrier_name[31]
        +char member_id[21]
        +DATE effective_date
        +DATE term_date
    }

    PATIENT_REC *-- DATE : contains
    PATIENT_REC *-- ADDRESS : contains
    PATIENT_REC *-- INSURANCE : contains 4
    INSURANCE *-- DATE : contains 2
```

## Padding and Alignment

### Struct Padding Example

**Without Padding**:
```c
struct example {
    char  a;     /* 1 byte */
    int   b;     /* 4 bytes */
    char  c;     /* 1 byte */
};
```

**Actual Layout** (32-bit system):
```
Offset  Field  Size  Padding
0       a      1     3 (pad to align b)
4       b      4     0
8       c      1     3 (pad to struct align)
Total: 12 bytes
```

**Optimized** (reorder fields):
```c
struct example {
    int   b;     /* 4 bytes */
    char  a;     /* 1 byte */
    char  c;     /* 1 byte */
    char  _pad[2]; /* Explicit padding */
};
Total: 8 bytes
```

**Rule**: Order fields largest to smallest for minimal padding

## Bit Fields

### Struct: FLAGS_REC

**Definition**:
```c
typedef struct {
    unsigned int active      : 1;  /* 1 bit */
    unsigned int compound    : 1;
    unsigned int controlled  : 1;
    unsigned int refrigerate : 1;
    unsigned int hazardous   : 1;
    unsigned int _reserved   : 27; /* Pad to 32 bits */
} FLAGS_REC;
```

**Size**: 4 bytes (32 bits total)

**Usage**:
```c
FLAGS_REC flags = {0};
flags.active = 1;
flags.controlled = 1;

if (flags.refrigerate) {
    // Special handling
}
```

**Notes**:
- Compact storage for boolean flags
- Non-portable across compilers (bit order)
- Use for C-Tree record space optimization

## Union Types

### Union: VARIANT_DATA

**Definition**:
```c
typedef union {
    long   as_long;
    double as_double;
    char   as_string[16];
} VARIANT_DATA;

typedef struct {
    char          type;  /* 'L'=long, 'D'=double, 'S'=string */
    VARIANT_DATA  data;
} VARIANT_FIELD;
```

**Usage**:
```c
VARIANT_FIELD field;

field.type = 'L';
field.data.as_long = 12345;

if (field.type == 'D') {
    printf("%.2f\n", field.data.as_double);
}
```

**Size**: 16 bytes (largest member)

**Notes**: Type field discriminates union interpretation

## Tips

1. **Document all fields** — type, size, offset, purpose
2. **Note field ranges** — valid values, constraints
3. **Show nested structs** — with full definitions
4. **Calculate sizes** — include padding
5. **Document C-Tree mapping** — if struct maps to file
6. **Note nullability** — which fields can be empty
7. **Show relationships** — struct dependency diagram
8. **Document bit fields** — bit positions and meanings

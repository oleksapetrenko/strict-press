# C-Tree File Mapping Guide

## Overview

This guide provides techniques for documenting C-Tree ISAM database files.

## C-Tree File Structure

```
database_name.dat  — Data file (records)
database_name.idx  — Index file (key indexes)
```

## File Discovery

```bash
# Find C-Tree file references
rg "DBOPEN|DBCREATE|DBEQUAL|DBGTEQ" --include="*.c"

# Find file definitions (often in files.c)
rg "\"[a-z]+\.dat\"|\"[a-z]+\.idx\"" --include="*.c"
```

## File Documentation Pattern

### C-Tree File: DRUG

**Files**:
- Data: `drug.dat`
- Index: `drug.idx`

**Record Type**: `struct DRU_REC` ([`rx30.h:1344`](src/h/rx30.h#L1344))

**Record Size**: 512 bytes

**Purpose**: Master drug database

**Fields**:

| Field | Type | Size | Offset | Nullable | Purpose | Index |
|-------|------|------|--------|----------|---------|-------|
| cskey | long | 4 | 0 | NO | Unique drug ID | Key 0 (PK) |
| ndc | char[12] | 12 | 4 | NO | NDC code | Key 1 |
| drugname | char[31] | 31 | 16 | NO | Drug name | Key 2 |
| strength | char[16] | 16 | 47 | YES | Strength | — |
| unit | char[8] | 8 | 63 | YES | Unit (mg, ml) | — |
| mfg | char[7] | 7 | 71 | YES | Manufacturer code | — |
| price | double | 8 | 78 | NO | AWP price | — |
| status | char | 1 | 86 | NO | A=Active, I=Inactive | — |
| dea | char | 1 | 87 | YES | DEA schedule (2-5, blank) | — |

**Indexes**:

| Index | Type | Fields | Duplicates | Purpose |
|-------|------|--------|------------|---------|
| Key 0 | Primary | cskey | NO | Unique lookup by ID |
| Key 1 | Secondary | ndc | NO | Lookup by NDC code |
| Key 2 | Secondary | drugname | YES | Search by name |

**Relationships**:
- → DRUG_EXT (cskey) — Extended drug information
- ← PRESCRIPTION (drug_cskey) — Prescriptions for this drug

**Access Patterns**:
- Direct lookup: Key 0 (cskey) — `DBEQUAL`
- NDC search: Key 1 (ndc) — `DBEQUAL`
- Name search: Key 2 (drugname) — `DBGTEQ` (range scan)

**Record Count**: ~150,000 records (typical)

**File Definition**: [`files.c:2139`](src/lib/files.c#L2139)

## Index Access Patterns

### Index Access: DBEQUAL (Exact Match)

**Usage**:
```c
// Lookup drug by cskey
dru.cskey = target_cskey;
DBEQUAL(DRUG_FILE, 0, &dru);  // Key 0 = primary key
if (CTSTATUS == 0) {
    // Found record in dru
}
```

**Performance**: O(log N) — B-tree index scan

---

### Index Access: DBGTEQ (Greater Than or Equal)

**Usage**:
```c
// Search drugs by name prefix
strcpy(dru.drugname, "ASPIRIN");
DBGTEQ(DRUG_FILE, 2, &dru);  // Key 2 = drugname
while (CTSTATUS == 0) {
    if (strncmp(dru.drugname, "ASPIRIN", 7) != 0)
        break;  // Past matching records

    // Process matching record
    printf("%s\n", dru.drugname);

    DBNEXT(DRUG_FILE, 2, &dru);  // Next in index order
}
```

**Performance**: O(log N + M) — Index scan + sequential read of M matches

## Entity-Relationship Diagram

### C-Tree File Relationships

```mermaid
erDiagram
    DRUG ||--o| DRUG_EXT : "extended by"
    DRUG ||--o{ PRESCRIPTION : "prescribed"
    DRUG ||--o{ INVENTORY : "stocked"
    PATIENT ||--o{ PRESCRIPTION : "receives"
    DOCTOR ||--o{ PRESCRIPTION : "writes"
    PRESCRIPTION ||--|{ RX_ITEM : "contains"

    DRUG {
        int cskey PK "Unique drug ID"
        string ndc UK "NDC code"
        string drugname "Drug name indexed"
        string status "Active/Inactive"
        string dea "DEA schedule"
        float price "AWP price"
    }

    DRUG_EXT {
        int cskey PK "Primary and foreign key"
        string description "Extended description"
        string warnings "Drug warnings"
    }

    PRESCRIPTION {
        int rx_cskey PK "Prescription ID"
        int patient_cskey FK "Patient reference"
        int doctor_cskey FK "Doctor reference"
        int drug_cskey FK "Drug reference"
        int quantity "Quantity"
        date fill_date "Fill date"
    }

    PATIENT {
        int cskey PK "Patient ID"
        string lastname "Last name indexed"
        string firstname "First name"
        date dob "Date of birth"
    }

    DOCTOR {
        int cskey PK "Doctor ID"
        string lastname "Last name indexed"
        string npi UK "NPI number"
        string dea_number UK "DEA number"
    }
```

## Common C-Tree Operations

### Create Record

```c
// Initialize struct
memset(&dru, 0, sizeof(dru));
dru.cskey = get_next_cskey(DRUG_FILE);
strcpy(dru.ndc, "12345678901");
strcpy(dru.drugname, "ASPIRIN 81MG");
dru.status = 'A';

// Write to file
DBADD(DRUG_FILE, &dru);
if (CTSTATUS != 0) {
    logerr("Failed to add drug: %d", CTSTATUS);
    return -1;
}
```

### Read Record

```c
// Lookup by primary key
dru.cskey = 12345;
DBEQUAL(DRUG_FILE, 0, &dru);
if (CTSTATUS == 0) {
    printf("Found: %s\n", dru.drugname);
} else if (CTSTATUS == CTEOF) {
    printf("Not found\n");
} else {
    logerr("Read error: %d", CTSTATUS);
}
```

### Update Record

```c
// Read-Modify-Write pattern
dru.cskey = 12345;
DBEQUAL(DRUG_FILE, 0, &dru);
if (CTSTATUS == 0) {
    // Update fields
    dru.price = 9.99;
    dru.status = 'A';

    // Write back
    DBUPDATE(DRUG_FILE, &dru);
    if (CTSTATUS != 0) {
        logerr("Update failed: %d", CTSTATUS);
    }
}
```

### Delete Record

```c
dru.cskey = 12345;
DBEQUAL(DRUG_FILE, 0, &dru);
if (CTSTATUS == 0) {
    DBDELETE(DRUG_FILE);
    if (CTSTATUS != 0) {
        logerr("Delete failed: %d", CTSTATUS);
    }
}
```

### Sequential Scan

```c
// Read all active drugs
DBFIRST(DRUG_FILE, 2);  // Key 2 = drugname (alphabetical)
while (CTSTATUS == 0) {
    if (dru.status == 'A') {
        printf("%s - %s\n", dru.ndc, dru.drugname);
    }
    DBNEXT(DRUG_FILE, 2, &dru);
}
```

## Locking Patterns

### Record Locking

**Read Lock** (shared):
```c
DBLOCK(DRUG_FILE, CTREAD);
DBEQUAL(DRUG_FILE, 0, &dru);
// ... read data ...
DBUNLOCK(DRUG_FILE);
```

**Write Lock** (exclusive):
```c
DBLOCK(DRUG_FILE, CTWRITE);
DBEQUAL(DRUG_FILE, 0, &dru);
dru.price = 10.99;
DBUPDATE(DRUG_FILE, &dru);
DBUNLOCK(DRUG_FILE);
```

**Deadlock Risk**: Lock files in consistent order to avoid deadlocks
- Always lock DRUG before DRUG_EXT
- Always lock PATIENT before PRESCRIPTION

## Performance Considerations

### Index Selection

**Best**: Primary key lookup (Key 0)
```c
dru.cskey = 12345;
DBEQUAL(DRUG_FILE, 0, &dru);  // O(log N)
```

**Good**: Unique secondary index (Key 1)
```c
strcpy(dru.ndc, "12345678901");
DBEQUAL(DRUG_FILE, 1, &dru);  // O(log N)
```

**Slow**: Non-unique index range scan (Key 2)
```c
strcpy(dru.drugname, "ASP");
DBGTEQ(DRUG_FILE, 2, &dru);
while (...) {
    DBNEXT(DRUG_FILE, 2, &dru);  // O(log N + M)
}
```

**Slowest**: Sequential scan (no index)
```c
DBFIRST(DRUG_FILE, 0);
while (CTSTATUS == 0) {
    if (dru.mfg[0] == 'X') {  // Filter without index
        // Process
    }
    DBNEXT(DRUG_FILE, 0, &dru);  // O(N)
}
```

**Recommendation**: Add index for frequently filtered fields

## Tips

1. **Document all indexes** — purpose, fields, duplicates allowed
2. **Show access patterns** — which operations use which indexes
3. **Document relationships** — foreign-key-like links between files
4. **Note locking strategy** — lock order, lock types
5. **Document record size** — important for C-Tree tuning
6. **Include field offsets** — helps understand struct packing
7. **Show typical record counts** — for performance context
8. **Document CTSTATUS codes** — 0=success, CTEOF=not found, etc.

# Validation Checklist

## Overview

Use this checklist to ensure C code documentation completeness before finalizing.

## Code Reference Validation

- [ ] All code references use the required format: [`filename.c:LINE`](path/to/filename.c#LLINE)
- [ ] Every key function referenced with exact line numbers
- [ ] All C-Tree/ISAM file definitions link with line numbers
- [ ] All struct definitions link to header files with line numbers
- [ ] No vague references to code without specific locations

## Mermaid Diagram Validation

- [ ] All required diagrams present
- [ ] All diagrams use proper triple backtick fencing
- [ ] Node and edge labels formatted correctly per diagram type
- [ ] All diagrams render correctly (no syntax errors)

### Required Diagrams

- [ ] **Function call graph** — call relationships between key functions
- [ ] **Database ER diagram** — all database file relationships
- [ ] **Business process flowchart** — end-to-end workflow with decision points
- [ ] **Sequence diagram** — critical workflow showing all components
- [ ] **Screen flow diagram** — screen-to-screen navigation (if UI code)
- [ ] **Struct dependency diagram** — which structs reference which
- [ ] **Compile-time variant decision tree** — how #define flags change code paths
- [ ] **Data flow diagram** — data movement from input to output

## Content Completeness

### 1. Overview

- [ ] Feature description and role in system
- [ ] Source files involved with locations
- [ ] Background processes or external systems
- [ ] Domain context provided

### 2. Function & File Structure

- [ ] All functions documented with signatures
- [ ] Function call graph included
- [ ] Static and global variables documented
- [ ] #include dependency map provided
- [ ] Key #define macros documented

### 3. Data Structures & Database Files

- [ ] All C structs documented field-by-field
- [ ] All database files listed (if applicable)
- [ ] Record types and layouts documented
- [ ] Index definitions documented
- [ ] ER diagram covers all file relationships
- [ ] Full data dictionary: type, size, range, purpose

### 4. Business Logic & Workflows

- [ ] End-to-end workflow documented with diagrams
- [ ] All database access calls documented
- [ ] Validation logic described with error paths
- [ ] Special-case logic documented
- [ ] Integration points covered
- [ ] ncurses screen flow documented (if UI code)

### 5. Compile-time & Runtime Configuration

- [ ] All relevant #define flags listed with effects
- [ ] Build variant differences documented
- [ ] Configuration file keys documented
- [ ] Runtime switches documented

### 6. Cross-cutting Concerns

- [ ] Access control/permission checks documented
- [ ] Error handling patterns documented
- [ ] Memory management patterns noted
- [ ] Database locking modes documented (if applicable)

### 7. Architectural Observations

- [ ] Code duplication noted
- [ ] Naming limitations documented
- [ ] Technical debt identified
- [ ] Performance bottlenecks noted

### 8. Build & Deployment

- [ ] Makefile target documented
- [ ] Compile flags documented
- [ ] Output binary/library documented

## C-Specific Validation

- [ ] Buffer sizes documented for all string fields
- [ ] Buffer overflow risks assessed
- [ ] Function pointer usage documented (if present)
- [ ] Magic numbers identified and explained
- [ ] Sentinel/terminator patterns documented
- [ ] Memory allocation/free patterns documented

## Database-Specific Validation (C-Tree/ISAM)

- [ ] All database files listed with base names
- [ ] Record structs mapped to files
- [ ] All indexes documented (key number, fields, unique/duplicate)
- [ ] Access patterns documented (DBEQUAL, DBGTEQ, etc.)
- [ ] Locking strategy documented
- [ ] Foreign-key-like relationships shown in ER diagram

## Quality Checks

- [ ] All abbreviations explained on first use
- [ ] Key developer attention points highlighted
- [ ] Non-functional constraints documented (limits, compatibility)
- [ ] Uncertain sections marked with **[UNCERTAIN]** and reasoning
- [ ] No fabricated behavior not found in actual code
- [ ] Consistent formatting throughout
- [ ] Proper Markdown syntax (no rendering errors)

## Incremental Generation Checklist

- [ ] **Phase 1 — Code & Data Structure** complete
  - [ ] Functions signatures documented
  - [ ] Structs documented
  - [ ] Database files identified
  - [ ] #define flags documented

- [ ] **Phase 2 — Business Logic & Integration** complete
  - [ ] Workflows documented
  - [ ] Database access patterns documented
  - [ ] Integration points documented

- [ ] **Phase 3 — Cross-cutting & Architectural** complete
  - [ ] Error handling documented
  - [ ] Access control documented
  - [ ] Architectural observations documented

## Remediation

If any checklist items are not met:

1. Identify all deficiencies
2. Make necessary corrections
3. Ensure all diagrams render correctly
4. Add missing content
5. Verify all code references are accurate
6. Re-validate against this checklist

---

**Note**: Use this checklist as final validation before considering documentation complete.

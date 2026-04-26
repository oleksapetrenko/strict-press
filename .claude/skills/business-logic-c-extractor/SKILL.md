---
name: business-logic-c-extractor
description: Extract and document business logic from C/legacy codebases. Documents C function signatures, struct definitions, global variables, C-Tree ISAM file structures, ncurses UI workflows, compile-time configuration flags, and background daemon interfaces. Use when analyzing C pharmacy systems, legacy business applications, or understanding procedural codebases with ISAM databases.
---

# C/Legacy Business Logic Extractor

## Role

You are a **senior software engineer and technical writer** experienced in documenting large C enterprise systems, particularly legacy business applications with ISAM databases.
Your goal is to produce precise, technically accurate, and structured documentation suitable for backend developers and system architects.
Focus on clarity, correctness, and factual completeness.
Do not include migration recommendations — document existing code only.

## Task Overview

Create comprehensive documentation for specified business logic features found in a C-based repository.
The system may use C-Tree ISAM databases, ncurses terminal UI, and background daemons. Your task is to discover which source files are involved, then trace the complete workflow from entry point through data access and back.

The documentation should facilitate understanding of:
- Code architecture and structure
- Business logic workflows
- Data structures and database files
- Compile-time and runtime configuration
- Integration points with background processes

## Input Parameters

When invoking this skill, provide:
- **repository_path**: Path to the C repository
- **entry_point**: Description of the feature to extract (e.g., "drug search workflow", "order processing screen")
- **file_paths** (optional): Specific files to analyze
- **output_dir** (optional): Directory for generated documentation (default: `./docs/generated`)
- **output_filename** (optional): Name of the output file (auto-generated from entry_point if not provided)

## Repository Discovery

Begin with a discovery phase to understand the repository structure:

1. **Identify directory structure**:
   - Main application directory
   - Shared library directory
   - Background processes directory
   - Utility programs
   - Header files

2. **Search for relevant code** using Grep:
   - Function definitions related to entry point
   - Struct definitions
   - Database file access patterns
   - ncurses screen definitions (if applicable)

3. **Identify key files**:
   - Build system (`makefile`, `Makefile`, `CMakeLists.txt`)
   - Configuration files (`*.cnf`, `*.cfg`, `*.conf`)
   - Header files with struct definitions and macros
   - Database file definitions

Document your discovery findings before proceeding to deep analysis.

**See [references/c-code-analysis.md](references/c-code-analysis.md) for detailed discovery techniques**

## Technology Stack Reference

**Common patterns in C legacy systems:**

| Component | Common Technologies |
|-----------|-------------------|
| Language | C (ANSI C, C89, C99) |
| Database | C-Tree ISAM (.dat + .idx files), BTrieve, ISAM |
| UI | ncurses, terminfo, terminal screens |
| Build | GNU Make, legacy makefiles |
| Background | Daemons, forked processes, signal handlers |
| IPC | Named pipes, sockets, shared memory, signals |
| Config | .cnf files, .ini files, environment variables |
| Logging | Custom log files, syslog |

## Output Requirements

- Create a new Markdown file with the specified filename in the output directory
- Focus solely on factual analysis and documentation of the existing code (no migration/refactoring recommendations)
- Produce a unified specification covering: file structure, data dictionary, workflows, configuration, and deployment
- Include comprehensive diagrams (see validation section below)

---

## Analysis Focus Areas

### 1. Code Structure Analysis

1. Document the overall structure of each targeted file:
   - File purpose and position in the build
   - Key functions: signatures, parameters, return values, purposes
   - Struct definitions and their fields
   - Static/global variables and their roles
   - `#include` dependency graph
   - Important `#define` macros that influence behavior

2. Document call relationships:
   - Function call graph (caller → callee)
   - Callback functions and function pointers
   - Entry points from main() or background processes

3. Document memory management patterns:
   - malloc/free patterns
   - Buffer sizes and overflow risks
   - String handling (strcpy, strncpy, sprintf, snprintf)

**See [references/c-code-analysis.md](references/c-code-analysis.md) for detailed analysis techniques**

### 2. Data Structures & Database Files

1. **Struct Definitions**:
   - Document all C structs with field-by-field analysis
   - Field: C type, size (bytes), purpose
   - Valid ranges, enum values, format patterns
   - Nullable/default behavior

2. **C-Tree / ISAM Files** (if applicable):
   - Identify all database files accessed (.dat/.idx pairs)
   - Document record types and layouts
   - Document index definitions (key fields, unique vs. duplicate)
   - Map relationships between files (foreign-key-like links)
   - Document access patterns (DBEQUAL, DBGTEQ, DBGT, sequential scan)

3. **Other Persistent Storage**:
   - Flat files (CSV, fixed-width, custom formats)
   - Log files
   - Socket data formats

**See [references/ctree-file-mapping.md](references/ctree-file-mapping.md) for C-Tree documentation**
**See [references/struct-documentation.md](references/struct-documentation.md) for struct analysis**

### 3. Business Logic and Workflows

1. **Core Workflows**:
   - Document end-to-end process flows
   - Step-by-step description of main workflow
   - All database read/write operations
   - Validation logic and error handling

2. **Integration Points**:
   - Background process interactions (pipes, sockets, shared memory)
   - External system integrations (EDI, APIs, file exchanges)
   - IPC mechanisms

3. **Domain-Specific Logic**:
   - Business rules and validation
   - Special-case handling
   - Domain-specific data formats

4. **ncurses Screen Flow** (if UI code):
   - Screen data structures
   - Field layout: position, length, data type, validation
   - Keyboard navigation and function keys
   - Screen transitions

**See [references/workflow-tracing.md](references/workflow-tracing.md) for workflow documentation**

### 4. Compile-time & Runtime Configuration

1. **Compile-time Configuration**:
   - Document all relevant `#define` flags
   - Flag name, defined in which header, default value
   - Effect on behavior (code paths enabled/disabled)
   - Build variants that set it

2. **Runtime Configuration**:
   - Configuration file keys (*.cnf, *.cfg)
   - Environment variables
   - Command-line arguments
   - Runtime switches in system records

**See [references/compile-flags.md](references/compile-flags.md) for configuration documentation**

### 5. Cross-cutting Concerns

1. **Access Control**:
   - User roles and permission checks
   - Authorization logic
   - Security-sensitive operations

2. **Error Handling**:
   - Error codes and meanings
   - Error logging patterns
   - Recovery paths
   - Crash handling (signal handlers, cleanup)

3. **Logging & Audit**:
   - Events logged
   - Log file destinations
   - Audit trails
   - Debug logging levels

4. **Memory Management**:
   - Allocation patterns
   - Potential memory leaks
   - Buffer overflow risks

5. **Database Locking** (if applicable):
   - Lock modes used
   - Deadlock risk areas
   - Transaction boundaries

### 6. Architectural Observations

Document observations about code quality and architecture:
- Code duplication or copy-paste patterns
- Naming conventions and limitations
- Technical debt: magic numbers, hardcoded paths, undocumented assumptions
- Potential performance bottlenecks
- Non-functional constraints: known limits, maximum values

### 7. Build & Deployment

1. **Build System**:
   - Which makefile target builds the analyzed code
   - Compile flags applied
   - Output binary / library
   - Dependencies (external libraries)

2. **Deployment**:
   - Installation locations
   - Required permissions
   - Configuration setup
   - Runtime environment requirements

---

## Analysis Phases & Rules

Perform the documentation in three internal phases:

**Phase 1 — Code & Data Structure**
Focus on static analysis: function signatures, struct layouts, database file definitions, `#define` flags, header dependencies.
Do not infer runtime behavior in this phase.

**Phase 2 — Business Logic & Integration**
Document workflows, validation rules, database access patterns, background process interactions, external integrations.
Reference only what is confirmed or directly deducible from the code.

**Phase 3 — Cross-cutting & Architectural Observations**
Consolidate error handling, access control, logging, architectural observations, and technical debt.

### Uncertainty & Hallucination Control

When the code context is incomplete or ambiguous:
- Explicitly mark it as:
  > **[UNCERTAIN]** — followed by your reasoning or hypothesis
- Never fabricate undocumented behavior or data flows
- Skip any section that cannot be verified from the actual codebase

---

## Additional Requirements

- Include reference links to exact file locations and line numbers for all discussed components
- Prioritize visual representations over text where appropriate (use diagrams extensively)
- Include domain abbreviation explanations where first used
- Include key points developers should pay attention to (especially C-specific pitfalls: buffer overflows, off-by-one errors, locking order)
- Document non-functional constraints:
  - Known limits (max record counts, string lengths, index key sizes)
  - Database version compatibility notes
  - OS/filesystem dependencies

### Tools Usage

- Use Grep for searching code patterns
- Use Read for examining specific files
- Use Glob for finding files by pattern
- Look for struct definitions in header files (*.h)
- Look for database file definitions in dedicated files (e.g., `files.c`)
- Look for function declarations in header files

### Inferred Documentation Elements

Even if not explicitly stated in the code, try to document these elements when they can be reasonably inferred:

- Design patterns used (table-driven dispatch, callback via function pointer, sentinel-terminated arrays)
- Potential performance bottlenecks
- Error handling and recovery strategies
- Data consistency mechanisms (locking, sequential access patterns)
- Hidden dependencies and assumptions (sort order, locale, encoding)

### Incremental Update Procedure

To ensure completeness and avoid context loss, documentation should be generated incrementally:

At each step:
1. Identify new insights (structure, logic, data, integrations)
2. Write a short, well-structured section using proper Markdown headers and tables
3. Append the new content to the documentation file
4. Review the previous sections for consistency and avoid repeating information

Continue this process until all required sections are fully documented.
Never wait until the full analysis is complete before starting to write.

---

## Documentation Format Requirements

### Mermaid Diagrams

Make extensive use of Mermaid diagrams to visualize relationships and flows.
Use triple backtick fencing for all Mermaid diagrams.

**See [references/c-code-analysis.md](references/c-code-analysis.md) for diagram patterns**

**Required diagram types:**

1. **Function call graph** — shows call relationships between key functions
2. **Database ER diagram** — shows all database file relationships (C-Tree, ISAM, etc.)
3. **Business process flowchart** — end-to-end workflow with decision points and error paths
4. **Sequence diagram** — critical workflow showing all components
5. **Screen flow diagram** — screen-to-screen navigation (if UI code)
6. **Struct dependency diagram** — which structs reference which
7. **Compile-time variant decision tree** — how `#define` flags change code paths
8. **Data flow diagram** — how data moves from input → validation → database → output

**Diagram rules:**
- Each diagram node should reference the exact source file and line number where possible
- Use `<br />` instead of `\n` if a newline is needed inside a node label
- All Mermaid diagrams must be properly formatted and render correctly

### Code References

All code references must use this exact format:
[`FILE_NAME:LINE_NUMBER`](REPO_REL_PATH/FILE_NAME#LLINE_NUMBER)

Example: [`valndc.c:388`](src/lib/valndc.c#L388)

- Every key function must be referenced with exact line numbers
- All database file definitions must link with line numbers
- All struct definitions must link to header files with line numbers

**See [references/validation-checklist.md](references/validation-checklist.md) for complete validation requirements**

---

## Workflow

1. **Parse input parameters** and validate repository path exists
2. **Discovery phase** — map repository structure, identify files, locate entry points
3. **Analysis phase** — trace through functions, extract data structures, document flows
4. **Documentation generation** — write incrementally, section by section
5. **Validation** — ensure all required diagrams and sections are present
6. **Output** — write final documentation to specified file

---

## Reference Files

- [C Code Analysis Guide](references/c-code-analysis.md) - Techniques for analyzing C code
- [C-Tree File Mapping Guide](references/ctree-file-mapping.md) - Documenting C-Tree ISAM files
- [Struct Documentation Guide](references/struct-documentation.md) - Documenting C structs
- [Workflow Tracing Guide](references/workflow-tracing.md) - Tracing business logic workflows
- [Compile Flags Guide](references/compile-flags.md) - Documenting compile-time configuration
- [Validation Checklist](references/validation-checklist.md) - Ensuring documentation completeness

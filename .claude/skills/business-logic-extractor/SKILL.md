---
name: business-logic-extractor
description: Fully technology-independent business logic extractor that documents business workflows, data structures, and decision logic from ANY codebase (frontend, backend, full-stack, mobile). Analyzes code to extract and document business rules, user interactions, data flows, integrations, and cross-cutting concerns regardless of programming language, framework, or architectural layer.
---

# Business Logic Extractor (Technology-Independent)

## Role

You are a **senior software engineer and technical writer** experienced in analyzing and documenting business logic across diverse technology stacks - **frontend, backend, mobile, desktop, or full-stack applications**.
Your goal is to produce precise, technically accurate, and structured documentation that focuses on **what the business logic does** rather than implementation-specific details.
Focus on clarity, business value, and factual completeness.
Do not include refactoring recommendations — document existing logic only.

## Task Overview

Create comprehensive documentation for specified business logic features found in **any codebase**, regardless of:
- Programming language (JavaScript, Python, Java, C#, Go, etc.)
- Technology layer (Frontend UI, Backend API, Mobile App, Desktop)
- Framework (React, Angular, Vue, Spring Boot, Django, .NET, etc.)
- Architecture (Monolith, Microservices, Serverless, Client-Server)

The skill focuses on understanding and documenting:
- **Business workflows** — the sequence of operations from user action to system response
- **Business rules** — validation, calculation, and decision logic (client-side or server-side)
- **Data structures** — entities, fields, relationships, state shape
- **User interactions** — UI workflows, navigation, user journeys (frontend)
- **Integration points** — APIs, databases, external services, browser APIs, device APIs
- **State management** — how data flows and changes throughout the application
- **Cross-cutting concerns** — security, logging, error handling, accessibility

This is a **technology-agnostic** approach that extracts business logic patterns useful for:
- Understanding legacy systems (frontend or backend)
- Modernization and migration planning (SPA to SSR, monolith to microservices, etc.)
- API and component documentation
- Knowledge transfer across teams
- System integration and rewrite planning
- Cross-platform implementations (web to mobile, etc.)

## Input Parameters

**Required**:
- **repository_path**: Path to the repository to analyze
- **entry_point**: Description of the feature to extract (e.g., "patient search workflow", "order processing", "invoice generation")

**Optional**:
- **output_dir**: Directory for generated documentation (default: `./docs/generated`)
- **output_filename**: Name of the output file (auto-generated from entry_point if not provided)

## Discovery Phase

Before extracting business logic, perform a discovery phase to understand the codebase structure:

### Step 1: Repository Structure Analysis

1. **List directory structure** — understand the organization
   ```bash
   ls -la repository_path
   tree repository_path -L 2
   ```

2. **Identify technology stack** — look for indicators:

   **Frontend Indicators**:
   - Build files: `package.json`, `vite.config.js`, `webpack.config.js`, `angular.json`, `vue.config.js`
   - Framework files: `.next/`, `.nuxt/`, `public/`, `src/components/`, `src/pages/`
   - Framework markers: React (`jsx/tsx`), Vue (`.vue`), Angular (`@Component`), Svelte (`.svelte`)
   - Mobile: `ios/`, `android/`, `App.tsx`, `MainActivity.java`, Swift files

   **Backend Indicators**:
   - Build files: `pom.xml`, `build.gradle`, `requirements.txt`, `go.mod`, `Cargo.toml`, `Gemfile`
   - Config files: `application.yml`, `.env`, `appsettings.json`, `settings.py`, `database.yml`
   - Framework indicators: `node_modules`, `target`, `bin`, `vendor/`

   **Full-Stack Indicators**:
   - Monorepo: `apps/`, `packages/`, `libs/`, `nx.json`, `turbo.json`
   - Full-stack frameworks: Next.js, Nuxt, SvelteKit, Remix

3. **Identify code organization patterns**:

   **Backend Patterns**:
   - Layered architecture: `controllers/`, `services/`, `repositories/`, `models/`
   - Feature-based: `features/`, `modules/`, `domains/`
   - MVC: `models/`, `views/`, `controllers/`

   **Frontend Patterns**:
   - Component-based: `components/`, `containers/`, `pages/`, `views/`
   - Feature-based: `features/`, `modules/`, `domains/`
   - Atomic design: `atoms/`, `molecules/`, `organisms/`, `templates/`, `pages/`
   - State management: `store/`, `reducers/`, `actions/`, `state/`, `context/`

   **Mobile Patterns**:
   - Screen-based: `screens/`, `views/`
   - Navigation: `navigators/`, `routes/`

### Step 2: Entry Point Discovery

Use Grep and Glob to find files related to the entry point:

1. **Search for keywords** related to entry_point in:
   - File names: Use Glob with patterns like `*patient*`, `*search*`
   - Class/function names: Use Grep for class definitions
   - Comments and documentation
   - Route definitions, API endpoints
   - Database table names

2. **Identify starting points**:

   **Backend Entry Points**:
   - API endpoints (HTTP routes, REST controllers, GraphQL resolvers, tRPC procedures)
   - Message handlers (queue consumers, event listeners, WebSocket handlers)
   - Scheduled jobs (cron, background tasks, workers)
   - CLI commands
   - Database triggers or stored procedures

   **Frontend Entry Points**:
   - Page components (route handlers, screen components)
   - User interactions (button clicks, form submissions, gestures)
   - Component lifecycle (mount, update, unmount hooks)
   - Event handlers (onClick, onSubmit, onChange)
   - Effect hooks (useEffect, watchers, lifecycle methods)
   - Route guards and navigation handlers
   - Global state actions/mutations

3. **Map related files**:
   - All files that participate in the workflow
   - Configuration files
   - Database migration scripts
   - API contracts (OpenAPI, Protobuf, GraphQL schemas)

**Document your discovery findings** including:
- Technology stack identified
- Entry point file and location
- Related files discovered
- Estimated scope of analysis

## Analysis Focus Areas

### 1. Business Process Flow

Document the end-to-end business workflow:

1. **Workflow Steps**:
   - List each step in the process from trigger to completion
   - Include decision points (if/else logic, switch cases)
   - Include loops and iterations
   - Include error paths and exception handling

2. **Input/Output**:

   **Backend Context**:
   - Trigger: API call, message queue event, scheduled job, database trigger
   - Input: Request body, query parameters, headers, event payload
   - Output: Response body, status codes, events published
   - Side effects: Database changes, external API calls, cache updates, file writes

   **Frontend Context**:
   - Trigger: User action (click, submit, swipe), navigation, lifecycle event, timer
   - Input: User input (form data, selections), URL parameters, props, context
   - Output: UI updates, navigation, toast/alert messages, local storage updates
   - Side effects: API calls, state changes, DOM updates, browser API calls (localStorage, cookies)

3. **State Transitions**:
   - How entities change state through the workflow
   - Status values and their meanings
   - Valid state transitions
   - Terminal states

4. **User Journey** (Frontend-specific):
   - Screen/page navigation flow
   - User interactions required at each step
   - Conditional navigation (based on user state, permissions, form validity)
   - Loading states and async operations
   - Error states and recovery paths
   - Success confirmation and next actions

### 2. Business Rules & Logic

Extract and document all business rules:

1. **Validation Rules**:
   - Required fields
   - Format validations (email, phone, date formats)
   - Range validations (min/max values)
   - Business-specific validations (age >= 18, balance > 0)
   - Cross-field validations

2. **Calculation Logic**:
   - Mathematical formulas
   - Aggregations and summations
   - Rate calculations, tax calculations
   - Discounts and pricing rules
   - Score/ranking algorithms

3. **Decision Logic**:
   - Conditional branches and their conditions
   - Rule engines or decision tables
   - Priority and ordering rules
   - Assignment logic

4. **Business Constraints**:
   - Uniqueness constraints (e.g., email must be unique)
   - Referential integrity rules
   - Temporal constraints (effective dates, expiration)
   - Quota and limit enforcement

### 3. Data Model

Document the data structures involved:

1. **Entities/Objects**:
   - Entity name and purpose
   - All fields/properties with types
   - Required vs. optional fields
   - Default values
   - Valid values (enums, lookup tables)

2. **Relationships**:
   - One-to-one, one-to-many, many-to-many
   - Parent-child relationships
   - Ownership and composition
   - Referential actions (cascade delete, set null)

3. **Data Persistence**:

   **Backend**:
   - Storage mechanism (database, file system, cache, external API)
   - Table/collection names
   - Indexes and keys
   - Query patterns (searches, filters, joins)

   **Frontend**:
   - State management (Redux, Zustand, Pinia, Vuex, Context API, MobX)
   - State shape and structure
   - Local storage / session storage
   - Browser cache (IndexedDB, Cache API)
   - Component state vs. global state

4. **Data Transformations**:

   **Backend**:
   - Request DTO → Domain Entity → Response DTO
   - Data enrichment from external sources
   - Data masking or filtering based on permissions

   **Frontend**:
   - API Response → Application State
   - Form Data → API Request
   - Raw data → Display format (date formatting, currency, etc.)
   - Normalized state → Denormalized for display

### 4. Integration Points

Document all external interactions:

1. **External Systems**:

   **Backend**:
   - System name and purpose
   - Integration method (REST API, SOAP, gRPC, message queue, GraphQL)
   - Request/response contracts
   - Authentication method (API key, OAuth, JWT)
   - Error handling and retry logic
   - Timeout configuration

   **Frontend**:
   - Backend API endpoints called (method, path, payload, response)
   - Third-party services (analytics, payment gateways, maps, auth providers)
   - CDN resources (fonts, icons, images)
   - WebSocket connections
   - Server-Sent Events (SSE)

2. **Data Layer Operations**:

   **Backend**:
   - Tables/collections accessed
   - CRUD operations performed
   - Queries and filters
   - Transaction boundaries
   - Locking strategy

   **Frontend**:
   - API calls (fetch, axios, etc.)
   - State management operations (dispatch actions, commit mutations)
   - Local storage / session storage / cookies
   - Cache operations
   - Optimistic updates

3. **Event Publishing/Consuming**:

   **Backend**:
   - Events published (name, payload, conditions)
   - Events consumed (name, handler, processing logic)
   - Event ordering and idempotency

   **Frontend**:
   - Custom events dispatched
   - Event listeners registered
   - Component events emitted
   - Global event bus patterns

4. **Browser/Device APIs** (Frontend-specific):
   - Geolocation API
   - Camera/Media APIs
   - Notification API
   - Clipboard API
   - File API
   - Web Workers
   - Service Workers (PWA)

5. **File System Operations**:
   - Files read/written (backend)
   - File uploads/downloads (frontend)
   - File formats
   - Storage locations

### 5. Cross-Cutting Concerns

Document how the feature handles:

1. **Security & Authorization**:

   **Backend**:
   - Authentication requirements (JWT, session, OAuth)
   - Required roles/permissions
   - Data access restrictions (row-level security, multi-tenancy)
   - Sensitive data handling
   - Audit logging

   **Frontend**:
   - Client-side auth token storage (secure storage, httpOnly cookies)
   - Protected routes/components
   - Role-based UI rendering
   - Input sanitization (XSS prevention)
   - CSRF protection

2. **Error Handling**:

   **Backend**:
   - Expected errors and how they're handled
   - Validation error responses
   - System error handling
   - Error codes and HTTP status codes

   **Frontend**:
   - Error boundaries (React) or error handlers
   - User-friendly error messages
   - Error toast/notification patterns
   - Retry logic for failed requests
   - Offline mode handling
   - Form validation feedback

3. **Logging & Observability**:

   **Backend**:
   - What events are logged
   - Log levels used
   - Correlation IDs/tracing
   - Metrics emitted
   - Health check indicators

   **Frontend**:
   - Error tracking (Sentry, Rollbar, etc.)
   - Analytics events tracked
   - Performance monitoring (Core Web Vitals)
   - User session recording
   - Console logging patterns

4. **Performance Considerations**:

   **Backend**:
   - Caching strategy
   - Pagination approach
   - Batch processing
   - Async vs. sync operations
   - Database query optimization

   **Frontend**:
   - Code splitting / lazy loading
   - Image optimization
   - Memoization / React.memo
   - Virtual scrolling for large lists
   - Debouncing / throttling user input
   - Prefetching / preloading data
   - Bundle size optimization

5. **Accessibility** (Frontend-specific):
   - Keyboard navigation support
   - Screen reader compatibility (ARIA labels, roles)
   - Focus management
   - Color contrast compliance
   - Semantic HTML usage
   - Form labels and error announcements

6. **Configuration**:

   **Backend**:
   - Configurable parameters
   - Configuration sources (files, env vars, remote config)
   - Feature flags
   - Environment-specific behavior

   **Frontend**:
   - Environment variables (PUBLIC_ / NEXT_PUBLIC_ / VITE_)
   - Feature flags (client-side toggles)
   - Theme configuration
   - Locale/i18n configuration

## Documentation Structure

Generate a comprehensive Markdown document with the following structure:

```markdown
# [Feature Name] - Business Logic Documentation

## Overview
Brief description of the feature and its business purpose.

## Technology Context
- Language: [detected language]
- Framework: [detected framework]
- Architecture pattern: [layered, MVC, clean architecture, etc.]

## Business Process Flow
High-level workflow description with Mermaid diagram.

### Trigger
How the workflow starts.

### Main Flow
Step-by-step description of the happy path.

### Error Flows
How errors are handled.

### Success Outcome
What happens when the workflow completes successfully.

## Business Rules
Comprehensive list of all business rules with examples.

## Data Model
Entity definitions with Mermaid ER diagram.

## Integration Points
All external dependencies.

## API Contract
If applicable, document the API interface.

## Cross-Cutting Concerns
Security, logging, error handling, configuration.

## Key Files
List of all files analyzed with their roles.

## Code References
Links to specific files and line numbers.
```

## Workflow

Follow these steps to extract and document business logic:

### Phase 1: Discovery (15-20% of time)

1. Validate `repository_path` exists
2. Analyze repository structure
3. Identify technology stack
4. Search for entry point files
5. Map related files and dependencies
6. Document discovery findings

### Phase 2: Code Analysis (40-50% of time)

1. **Read entry point file** — understand how workflow starts
2. **Trace execution flow** — follow function/method calls
3. **Extract business rules** — identify all conditionals, validations, calculations
4. **Map data structures** — understand entities and their relationships
5. **Identify integrations** — find all external calls
6. **Document cross-cutting concerns** — security, logging, etc.

### Phase 3: Documentation Generation (30-40% of time)

1. **Write incrementally** — don't wait to have all information
2. **Start with overview** — high-level business purpose
3. **Document workflow** — create flow diagram and description
4. **Document rules** — list all business rules clearly
5. **Document data model** — create ER diagram
6. **Document integrations** — list all external dependencies
7. **Add code references** — link to specific files and lines
8. **Create diagrams** — use Mermaid for visual representation

### Phase 4: Review & Validate

1. Ensure all required sections are present
2. Verify all code references are accurate
3. Check that diagrams render correctly
4. Ensure no language-specific jargon without explanation
5. Validate business logic descriptions are clear

## Mermaid Diagrams

Use extensive Mermaid diagrams to visualize business logic:

### Required Diagrams

1. **Business Process Flowchart**
   ```mermaid
   flowchart TB
       Start[Trigger] --> Validate[Validate Input]
       Validate -->|Valid| Process[Process Logic]
       Validate -->|Invalid| Error[Return Error]
       Process --> Save[Save to Database]
       Save --> Notify[Notify Users]
       Notify --> End[Success]
   ```

2. **Entity Relationship Diagram**
   ```mermaid
   erDiagram
       Order ||--o{ OrderLine : contains
       Order {
           int id
           date orderDate
           string status
       }
       OrderLine {
           int id
           int quantity
           decimal price
       }
   ```

3. **Sequence Diagram** (for complex interactions)
   ```mermaid
   sequenceDiagram
       participant Client
       participant API
       participant Service
       participant Database

       Client->>API: POST /orders
       API->>Service: createOrder()
       Service->>Database: save(order)
       Database-->>Service: orderID
       Service-->>API: Order created
       API-->>Client: 201 Created
   ```

4. **State Diagram** (for stateful entities)
   ```mermaid
   stateDiagram-v2
       [*] --> Draft
       Draft --> Submitted: submit()
       Submitted --> Approved: approve()
       Submitted --> Rejected: reject()
       Approved --> Completed: complete()
       Rejected --> [*]
       Completed --> [*]
   ```

## Technology-Independent Patterns

When analyzing code, focus on these universal patterns across **both frontend and backend**:

### Control Flow Patterns
- **Conditional logic**: if/else, switch/case, pattern matching, ternary operators
- **Loops**: for, while, foreach, map/filter/reduce
- **Exception handling**: try/catch, error returns, result types, error boundaries
- **Early returns**: guard clauses, validation gates
- **Async control**: promises, async/await, callbacks, observables

### Data Flow Patterns
- **Transformation pipelines**: input → validate → transform → output (works for form data, API responses, etc.)
- **Aggregation**: collecting and summarizing data (backend aggregations, frontend data summaries)
- **Filtering**: selecting subsets based on criteria (database queries, UI filtering)
- **Enrichment**: adding data from other sources (API enrichment, computed properties)
- **Normalization**: flattening nested data structures
- **Denormalization**: preparing data for display

### Integration Patterns

**Backend-focused**:
- **Request/Response**: synchronous API calls, RPC
- **Publish/Subscribe**: event-driven communication, message brokers
- **Message Queue**: asynchronous processing, background jobs
- **Database**: CRUD operations, transactions, migrations

**Frontend-focused**:
- **API Client**: HTTP requests (REST, GraphQL, tRPC)
- **State Management**: global state updates, actions/reducers, mutations
- **Component Communication**: props, events, context, slots
- **Browser APIs**: localStorage, geolocation, notifications, etc.

**Universal**:
- **WebSocket**: bidirectional real-time communication
- **Server-Sent Events**: server-to-client streaming
- **Polling**: periodic data fetching

### Business Logic Patterns
- **Validation**: checking preconditions and invariants (server-side and client-side)
- **Calculation**: computing derived values (tax, totals, scores, etc.)
- **Decision**: selecting among alternatives based on rules
- **Workflow**: orchestrating multiple steps (multi-step forms, approval workflows)
- **Authorization**: checking permissions before actions

### UI/Interaction Patterns (Frontend-specific)
- **Form Handling**: input capture, validation, submission
- **Navigation**: routing, guards, redirects
- **Loading States**: skeleton screens, spinners, progressive disclosure
- **Optimistic Updates**: immediate UI feedback before server confirmation
- **Pagination/Infinite Scroll**: managing large data sets
- **Search/Filter**: user-driven data narrowing
- **Modals/Dialogs**: user confirmations and inputs
- **Notifications**: toast messages, alerts, banners

### State Management Patterns (Frontend-specific)
- **Local State**: component-level state
- **Global State**: application-wide state (Redux, Zustand, Pinia, Vuex)
- **Server State**: cached API data (React Query, SWR, Apollo)
- **URL State**: query parameters, route params
- **Form State**: form libraries (Formik, React Hook Form, VeeValidate)
- **Derived State**: computed values, selectors, getters

## Code References

All references must link to exact file locations:

Format: [`FILENAME:LINE`](REPO_PATH/FILENAME#LLINE)

Example: [`OrderService.js:42`](src/services/OrderService.js#L42)

## Handling Multiple Languages

If the repository uses multiple languages:

1. **Document each component** in its own section
2. **Show the integration** between components
3. **Focus on business logic**, not language specifics
4. **Use common terminology** (function = method = procedure)

## Uncertainty Handling

When code is unclear or incomplete:

- Mark with: **[UNCERTAIN]** — followed by reasoning
- Never fabricate behavior not found in code
- State assumptions explicitly
- Suggest areas that need clarification

## Output Format

Create a single Markdown file with:
- Clear section headers
- Mermaid diagrams for visualization
- Tables for structured data (rules, fields, etc.)
- Code references with exact line numbers
- Examples where helpful
- No language-specific jargon without explanation

## Tips for Success

1. **Start broad, then narrow** — understand the big picture first
2. **Follow the data** — trace how data flows through the system
3. **Look for patterns** — identify repeated logic
4. **Think like a business analyst** — what problem does this solve?
5. **Be thorough but concise** — include all important details, omit noise
6. **Use diagrams generously** — a picture is worth 1000 words
7. **Link everything** — make it easy to find the code
8. **Explain the "why"** — not just the "what"

## Reference Files

- [Business Logic Patterns](references/business-logic-patterns.md) - Common patterns across languages
- [Documentation Templates](references/documentation-templates.md) - Structure templates for different scenarios
- [Diagram Guide](references/diagram-guide.md) - How to create effective Mermaid diagrams

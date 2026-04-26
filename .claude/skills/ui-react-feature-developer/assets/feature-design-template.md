# Feature Design Document

**Purpose**: This document is the implementation blueprint. Task 2 (IMPLEMENT) must strictly follow it. Do not deviate during implementation.

**Constraints**: All implementation files must stay under 150 lines. Excludes: unit tests (.test, .spec), e2e tests, mocks, MSW handlers, Storybook stories (.stories). Plan file splits proactively during design.

**Checkboxes**: Mark `- [x]` when the item is addressed during design. All required items must be checked before proceeding to Task 2.

---

## 1. Scope

### 1.1 In Scope
- [ ] List all feature capabilities, user flows, and behaviors from requirements text
- [ ] List required pages, sections, and UI elements
- [ ] Each item must be explicitly described in requirements

### 1.2 Out of Scope
- [ ] List elements from Figma/images NOT in requirements—do not implement these
- [ ] Note any assumptions or future enhancements excluded

---

## 2. Pages & Routes

**Routing library**: [Identify from package.json — e.g., react-router-dom, @tanstack/react-router, next/router]

| Route | Page Component | Purpose |
|-------|----------------|---------|
| `/path` | `PageName` | Brief description |

- [ ] Define all routes and their paths
- [ ] Map each route to a page component
- [ ] Note route params, search params, or nested routes if applicable
- [ ] Document route guards or protected routes
- [ ] Specify routing library and version used

---

## 3. Component Hierarchy

Document the component tree for each page:

```
PageName
├── Layout (header, sidebar, etc.)
├── SectionA
│   ├── SubComponent1
│   └── SubComponent2
├── SectionB
│   └── ...
└── ...
```

- [ ] List pages and their top-level sections
- [ ] Identify reusable vs page-specific components
- [ ] Reuse existing project components where suitable
- [ ] Note which components need to be created vs already exist
- [ ] Verify each implementation file stays under 150 lines (excludes tests, mocks, MSW, stories) — split if needed

---

## 4. API Layer (when API integration required)

### 4.1 API Structure
- [ ] **Client class**: Path and responsibility (e.g., `api/clients/FeatureApiClient.ts`)
- [ ] **Hooks/queries**: List hooks for data fetching and mutations (e.g., `useFeatureList`, `useCreateFeature`)
- [ ] **Types**: Request/response types location

### 4.2 Endpoints
| Endpoint | Method | Hook/Client Method | Purpose |
|----------|--------|-------------------|---------|
| `/api/items` | GET | `useItems()` | Fetch list |
| `/api/items` | POST | `createItem()` | Create item |

- [ ] Map each API call to a hook or client method
- [ ] Document error handling strategy (toast, inline, redirect)
- [ ] Document loading and empty states

### 4.3 Data Flow
- [ ] Where does data enter the tree? (page, layout, provider)
- [ ] How is data passed down? (props, context, hooks)
- [ ] Cache invalidation strategy if applicable

---

## 5. Forms & Validation (when forms required)

### 5.1 Form Structure
| Form | Location | Fields | Submit Action |
|------|----------|--------|---------------|
| `CreateForm` | Page X | name, email, ... | POST /api/items |

### 5.2 Validation
- [ ] Validation library (project standard: react-hook-form, zod, etc.)
- [ ] Per-field validation rules
- [ ] Form-level validation if needed

### 5.3 Form State
- [ ] Default values
- [ ] Reset behavior (on success, on cancel)
- [ ] Error display (inline, toast, modal)

---

## 6. State Management

### 6.1 Local State
- [ ] Component-level state (useState) for UI-only concerns
- [ ] List components that hold local state and what for

### 6.2 Server State
- [ ] Data-fetching approach (React Query, SWR, etc.—per project)
- [ ] Where queries/mutations are invoked

### 6.3 Shared/Global State (if needed)
- [ ] Context, Zustand, Redux, or project standard
- [ ] What state is shared and why
- [ ] Do NOT introduce new state libraries without user approval

---

## 7. Design Tokens & Layout

Map visual specs to project tokens (from Figma or design system):

| Spec | Figma/Design Value | Project Token | Status |
|------|-------------------|---------------|--------|
| Primary bg | #0066CC | `var(--color-primary)` | Exists |
| Page padding | 24px | `var(--spacing-lg)` | Exists |
| Heading font | 20px / 600 | `var(--font-size-xl)` / `var(--font-weight-semibold)` | Exists |

- [ ] Colors, typography, spacing from Figma
- [ ] Layout breakpoints and responsive behavior
- [ ] Use project tokens; do not hardcode values
- [ ] **Missing tokens**: List any design values that have no matching project token. For each, note: the value, the intended purpose, and the new token name to create — follow the project's existing token naming convention and file placement from PROJECT_SPEC.MD

---

## 8. Accessibility

- [ ] Page landmarks (main, nav, aside)
- [ ] Heading hierarchy (h1 → h2 → h3)
- [ ] Focus order and skip links
- [ ] Form labels, error announcements (aria-live)
- [ ] Keyboard navigation for custom controls
- [ ] Color contrast compliance (4.5:1 normal text, 3:1 large text per WCAG AA)
- [ ] Reduced motion support (prefers-reduced-motion)

---

## 9. Error Handling & Error Boundaries

- [ ] Error Boundary placement (at route boundaries, around critical sections)
- [ ] Fallback UI for Error Boundaries
- [ ] Error states for async operations (API failures, network errors)
- [ ] Form validation error display strategy (inline, toast, summary)
- [ ] Loading states for async operations
- [ ] Empty states for lists and data displays

---

## 10. File Structure

```
src/
├── features/
│   └── feature-name/
│       ├── pages/
│       │   └── FeaturePage.tsx
│       ├── components/
│       │   ├── FeatureSection.tsx
│       │   └── index.ts
│       ├── hooks/
│       │   └── useFeatureData.ts
│       ├── api/
│       │   └── featureApiClient.ts
│       ├── types/
│       │   └── feature.types.ts
│       └── index.ts
```

- [ ] List exact file paths relative to project root
- [ ] Match existing project layout (FOLDER.md, PROJECT_SPEC.MD)
- [ ] Note any new directories and their purpose
- [ ] Verify each implementation file stays under 150 lines (excludes tests, mocks, MSW, stories)
- [ ] Include barrel exports (index.ts) for feature modules

---

## 11. Dependencies

- [ ] **External packages**: Any new package needed. List alternatives. Do NOT install without user approval.
- [ ] **Internal dependencies**: Existing components, hooks, API clients to reuse

---

## 12. Implementation Checklist (for Task 2)

Summary of what must be built—Task 2 uses this as the source of truth:

1. [ ] Routes and page components from §2
2. [ ] Component hierarchy from §3
3. [ ] API layer from §4 (if applicable)
4. [ ] Forms and validation from §5 (if applicable)
5. [ ] State management from §6
6. [ ] Design tokens and layout from §7
7. [ ] Accessibility from §8
8. [ ] Error handling and error boundaries from §9
9. [ ] File structure from §10
10. [ ] Barrel exports for feature modules
11. [ ] Unit tests for hooks and critical logic (if testing package configured)
12. [ ] JSDoc for public API functions and hooks

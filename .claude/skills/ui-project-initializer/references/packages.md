# Phase 3: Framework Packages Requirements Interview

Use AskUserQuestion for each decision. Show only options relevant to the framework selected in Phase 1. These are optional—start minimal unless user specifies needs. Only proceed to Phase 4 (Design) after user confirms summary.

**Conditional logic:** If framework is React or Next.js → show React/Next.js options. If Vue → show Vue options. If Angular → show Angular options.

---

## 12. State Management

- question: "Which state management solution? (or None to start minimal)"
- header: "State Management"
- multiSelect: false
- options (React/Next.js): None (Recommended) | Redux Toolkit | Zustand | Jotai | Recoil | Context API (built-in)
- options (Vue): None (Recommended) | Pinia | Vuex
- options (Angular): None (Recommended) | NgRx | Akita | Ngxs

---

## 13. Routing

- question: "Which routing solution? (or Built-in if framework provides it)"
- header: "Routing"
- multiSelect: false
- options (React): React Router | Built-in (if Next.js)
- options (Next.js): Built-in (Recommended): Next.js App Router
- options (Vue): Vue Router (Recommended)
- options (Angular): Built-in (Recommended): Angular Router

---

## 14. Data Fetching

- question: "Which data fetching solution? (or Built-in if framework provides it)"
- header: "Data Fetching"
- multiSelect: false
- options (React/Next.js): Built-in fetch (Recommended) | TanStack Query | SWR | Apollo Client (GraphQL) | None
- options (Vue): Built-in fetch (Recommended) | TanStack Query Vue | VueUse | Apollo Client Vue | None
- options (Angular): Angular HttpClient (Recommended) | Angular Query | Apollo Client Angular | None

---

## 15. Forms

- question: "Which form handling solution? (or Built-in if framework provides it)"
- header: "Forms"
- multiSelect: false
- options (React/Next.js): Built-in (Recommended) | React Hook Form | Formik | None
- options (Vue): Built-in (Recommended) | VeeValidate | None
- options (Angular): Built-in Reactive Forms (Recommended) | Built-in Template-driven | None

---

## 16. Design System / UI Component Library

- question: "Which design system or UI component library? (or None to build custom)"
- header: "Design System"
- multiSelect: false
- options (React/Next.js): None (Recommended) | Material-UI (MUI) | Chakra UI | Ant Design | Mantine | Radix UI | shadcn/ui
- options (Vue): None (Recommended) | Vuetify | Quasar | Element Plus | PrimeVue
- options (Angular): None (Recommended) | Angular Material | PrimeNG | NG Bootstrap | Clarity

---

## 17. Other Framework Packages

- question: "Any other framework-specific packages needed at setup?"
- header: "Other Packages"
- multiSelect: true
- options (React/Next.js): None (Recommended) | React DnD | React Spring | React Icons | React Helmet
- options (Vue): None (Recommended) | VueUse | Vue I18n | Vue Meta
- options (Angular): None (Recommended) | Angular CDK | Angular Animations

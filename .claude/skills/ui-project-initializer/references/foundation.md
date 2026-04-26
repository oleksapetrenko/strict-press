# Phase 1: Foundation Requirements Interview

Use AskUserQuestion to gather project requirements. Only proceed to Phase 2 (Main Tooling) after collecting all required information.

---

## 1. Framework Selection

- question: "Which framework should we use for this project?"
- header: "Framework"
- multiSelect: false
- options:
  - React (Recommended): Industry standard with great ecosystem
  - Next.js: React with SSR, file-based routing, and built-in bundler
  - Vue 3: Progressive framework with excellent DX
  - Angular: Full framework with built-in tooling

**Conditional:** If Next.js selected → ask rendering mode (question 1b). If Angular selected → skip question 2 (Bundle Tool).

---

## 1b. Rendering Mode (Next.js only)

- question: "Which rendering mode for Next.js?"
- header: "Rendering Mode"
- multiSelect: false
- options:
  - SPA: Client-side only
  - SSR: Server-side rendering
  - SSG: Static site generation
  - ISR: Incremental static regeneration
  - Hybrid (Recommended): Mix of static and dynamic

---

## 2. Bundle Tool

**Conditional:** Only ask if framework is React or Vue. Skip if Next.js or Angular (built-in bundler).

- question: "Which build tool / bundler should we use?"
- header: "Bundle Tool"
- multiSelect: false
- options:
  - Vite (Recommended): Fast HMR, modern ESM
  - Webpack: Mature, highly configurable
  - Parcel: Zero-config, fast
  - Rspack: Rust-based, Webpack-compatible

---

## 3. Project Name

- question: "What should the project folder be called?"
- header: "Project Name"
- multiSelect: false
- inputType: text
- validation: kebab-case, 1-64 chars, lowercase letters/numbers/hyphens only, no leading/trailing/consecutive hyphens
- example: "my-todo-app", "dashboard-project"

---

## 4. TypeScript

- question: "Should we use TypeScript?"
- header: "TypeScript"
- multiSelect: false
- options:
  - yes (Recommended): Type safety and better DX
  - no: Plain JavaScript

---

## 5. Package Manager

- question: "Which package manager should we use?"
- header: "Package Manager"
- multiSelect: false
- options:
  - npm (Recommended): Default, widely supported
  - pnpm: Fast, disk-efficient
  - yarn: Classic package manager
  - bun: All-in-one runtime and package manager

---

## 6. Folder Architecture

- question: "Which folder structure should we use?"
- header: "Architecture"
- multiSelect: false
- options:
  - Feature-driven (Recommended): Organized by feature/domain
  - Atomic design: atoms / molecules / organisms / templates / pages

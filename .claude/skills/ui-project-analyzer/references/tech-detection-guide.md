# Frontend Tech Stack Detection Guide

This guide helps identify technologies used in a frontend project by analyzing `package.json` and configuration files.

## Framework Detection

### React
- **Dependencies:** `react`, `react-dom`
- **Common configs:** `.babelrc`, `tsconfig.json` with JSX settings
- **Indicators:** `jsx` or `tsx` files, `@vitejs/plugin-react`

### Vue.js
- **Dependencies:** `vue`
- **Common configs:** `vue.config.js`, `vite.config.js` with `@vitejs/plugin-vue`
- **Indicators:** `.vue` files, `@vue/compiler-sfc`

### Angular
- **Dependencies:** `@angular/core`, `@angular/common`
- **Common configs:** `angular.json`, `tsconfig.json`
- **Indicators:** `component.ts` files, `@angular/cli`

### Next.js
- **Dependencies:** `next`
- **Common configs:** `next.config.js`, `next.config.mjs`
- **Indicators:** `pages/` or `app/` directory

### Svelte
- **Dependencies:** `svelte`
- **Common configs:** `svelte.config.js`, `vite.config.js` with `@sveltejs/vite-plugin-svelte`
- **Indicators:** `.svelte` files

## Build Tools

### Vite
- **Dependencies:** `vite`, `@vitejs/*`
- **Config file:** `vite.config.js`, `vite.config.ts`

### Webpack
- **Dependencies:** `webpack`, `webpack-cli`
- **Config file:** `webpack.config.js`

### Parcel
- **Dependencies:** `parcel`
- **Config file:** `.parcelrc`

### Rollup
- **Dependencies:** `rollup`
- **Config file:** `rollup.config.js`

## Testing Tools

### Unit Testing

**Vitest:**
- **Dependency:** `vitest`
- **Config:** `vitest.config.js` or in `vite.config.js`

**Jest:**
- **Dependencies:** `jest`, `@jest/core`
- **Config:** `jest.config.js`, `jest.config.json`

### E2E Testing

**Playwright:**
- **Dependencies:** `playwright`, `@playwright/test`
- **Config:** `playwright.config.js`, `playwright.config.ts`

**Cypress:**
- **Dependency:** `cypress`
- **Config:** `cypress.config.js`, `cypress.json`

**Puppeteer:**
- **Dependency:** `puppeteer`

### Testing Utilities

- `@testing-library/react` - React Testing Library
- `@testing-library/vue` - Vue Testing Library
- `@testing-library/user-event` - User interaction simulation
- `@testing-library/jest-dom` - Custom Jest matchers
- `jsdom` - DOM implementation for Node
- `happy-dom` - Fast DOM implementation

## Code Quality Tools

### Linting

**ESLint:**
- **Dependency:** `eslint`
- **Config:** `.eslintrc.js`, `.eslintrc.json`, `eslint.config.js`
- **Common plugins:**
  - `@typescript-eslint/eslint-plugin` - TypeScript support
  - `eslint-plugin-react` - React rules
  - `eslint-plugin-vue` - Vue rules

**Stylelint:**
- **Dependency:** `stylelint`
- **Config:** `.stylelintrc.json`, `stylelint.config.js`

### Formatting

**Prettier:**
- **Dependency:** `prettier`
- **Config:** `.prettierrc`, `.prettierrc.json`, `prettier.config.js`
- **Plugins:**
  - `prettier-plugin-tailwindcss` - Tailwind class sorting

### Type Checking

**TypeScript:**
- **Dependency:** `typescript`
- **Config:** `tsconfig.json`

## Styling Solutions

### CSS Frameworks

**Tailwind CSS:**
- **Dependency:** `tailwindcss`
- **Config:** `tailwind.config.js`, `tailwind.config.ts`
- **Indicators:** `@tailwind` directives in CSS

**Bootstrap:**
- **Dependencies:** `bootstrap`, `react-bootstrap`, `vue-bootstrap`

**Material-UI (MUI):**
- **Dependencies:** `@mui/material`, `@mui/icons-material`

**Ant Design:**
- **Dependency:** `antd`

**Chakra UI:**
- **Dependencies:** `@chakra-ui/react`, `@chakra-ui/icons`

### CSS Preprocessors

**Sass/SCSS:**
- **Dependency:** `sass`
- **Indicators:** `.scss`, `.sass` files

**Less:**
- **Dependency:** `less`
- **Indicators:** `.less` files

**PostCSS:**
- **Dependency:** `postcss`
- **Config:** `postcss.config.js`

### CSS-in-JS

**styled-components:**
- **Dependency:** `styled-components`

**Emotion:**
- **Dependencies:** `@emotion/react`, `@emotion/styled`

**styled-jsx:**
- **Dependency:** `styled-jsx`

## State Management

**Redux:**
- **Dependencies:** `redux`, `react-redux`, `@reduxjs/toolkit`

**Zustand:**
- **Dependency:** `zustand`

**MobX:**
- **Dependencies:** `mobx`, `mobx-react`, `mobx-react-lite`

**Recoil:**
- **Dependency:** `recoil`

**Jotai:**
- **Dependency:** `jotai`

**Pinia (Vue):**
- **Dependency:** `pinia`

**Vuex (Vue):**
- **Dependency:** `vuex`

## Routing

**React Router:**
- **Dependency:** `react-router-dom`

**Vue Router:**
- **Dependency:** `vue-router`

**TanStack Router:**
- **Dependency:** `@tanstack/react-router`

## Form Handling

**React Hook Form:**
- **Dependency:** `react-hook-form`

**Formik:**
- **Dependency:** `formik`

**Validation Libraries:**
- `yup` - Schema validation
- `zod` - TypeScript-first validation

## HTTP & Data Fetching

**Axios:**
- **Dependency:** `axios`

**TanStack Query (React Query):**
- **Dependency:** `@tanstack/react-query`

**SWR:**
- **Dependency:** `swr`

**Apollo Client (GraphQL):**
- **Dependencies:** `@apollo/client`, `graphql`

## Utilities

**Lodash:**
- **Dependencies:** `lodash`, `lodash-es`

**Date Libraries:**
- `date-fns` - Modern date utility
- `dayjs` - Lightweight alternative to Moment.js
- `moment` - Classic date library

**UUID:**
- **Dependency:** `uuid`

## Package Managers

Detect from lock files:
- `package-lock.json` → npm
- `yarn.lock` → Yarn
- `pnpm-lock.yaml` → pnpm
- `bun.lockb` → Bun

## Configuration Files to Check

1. `package.json` - Dependencies and scripts
2. `tsconfig.json` - TypeScript configuration
3. `vite.config.js|ts` - Vite configuration
4. `webpack.config.js` - Webpack configuration
5. `.eslintrc.*` - ESLint configuration
6. `.prettierrc.*` - Prettier configuration
7. `tailwind.config.js|ts` - Tailwind configuration
8. `postcss.config.js` - PostCSS configuration
9. `vitest.config.js|ts` or `jest.config.js` - Test configuration
10. `playwright.config.js|ts` or `cypress.config.js` - E2E test configuration

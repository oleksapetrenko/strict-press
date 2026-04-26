# Phase 2: Main Tooling Requirements Interview

Use AskUserQuestion for each decision. Show only options relevant to the framework selected in Phase 1. Only proceed to Phase 3 (Framework Packages) after collecting all required information.

**Conditional logic:** If framework is React or Next.js → show React/Next.js options. If Vue → show Vue options. If Angular → show Angular options.

---

## 7. Styling Approach

- question: "Which styling approach would you like to use?"
- header: "Styling"
- multiSelect: true
- options (React/Next.js): Tailwind CSS (Recommended) | CSS Modules | styled-components | Emotion | Stitches | Vanilla CSS
- options (Vue): Tailwind CSS (Recommended) | CSS Modules | Scoped CSS (Vue SFC) | UnoCSS | Vanilla CSS
- options (Angular): Angular Material (Recommended) | Tailwind CSS | CSS Modules | SCSS | Vanilla CSS

---

## 8. Testing Tools

- question: "Which testing tools should we include? (select all that apply or None)"
- header: "Testing"
- multiSelect: true
- options (React/Next.js): Vitest (Recommended) | Jest | React Testing Library | Playwright | Cypress | None
- options (Vue): Vitest (Recommended) | Vue Test Utils | Playwright | Cypress | None
- options (Angular): Jest (Recommended) | Karma | Jasmine | Angular Testing Library | Playwright | Cypress | None

---

## 9. Quality Tools (Linters and Formatters)

- question: "Which linters and formatters should we include? (select all that apply)"
- header: "Quality Tools"
- multiSelect: true
- options (React/Next.js): ESLint (Recommended) | Prettier (Recommended) | Biome | Stylelint
- options (Vue): ESLint (Recommended) | Prettier (Recommended) | Biome | Stylelint
- options (Angular): ESLint (Recommended) | Angular ESLint | Prettier (Recommended) | Biome

**Note:** At least one of ESLint or Biome should be selected.

---

## 10. Storybook

- question: "Would you like to set up Storybook for component documentation?"
- header: "Storybook"
- multiSelect: false
- options:
  - no (Recommended): Start minimal
  - yes: Component documentation and isolation

---

## 11. Mock Service Worker (MSW)

- question: "Would you like to set up Mock Service Worker (MSW) for API mocking?"
- header: "MSW"
- multiSelect: false
- options:
  - no (Recommended): Start minimal
  - yes: API mocking for development and testing (creates dev and dev:msw commands)

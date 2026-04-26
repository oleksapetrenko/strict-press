# Styling Patterns

**ALWAYS** follow the project's existing styling approach

**ALWAYS** use existing design tokens according to the project's styling system

**ALWAYS** use Tailwind utility classes as design tokens when using Tailwind

**NEVER** use Tailwind arbitrary values when an equivalent theme token exists

**ALWAYS** use var(--token-name) for CSS Modules and plain CSS

**ALWAYS** use theme tokens for styled-components, emotion, and CSS-in-JS

**ALWAYS** use SCSS variables for BEM/SCSS projects

**ALWAYS** use .module.css for CSS Modules

**ALWAYS** use component-scoped styles for CSS-in-JS

**ALWAYS** use BEM naming convention for BEM projects

**ALWAYS** use dark: variant when the project implements dark mode

**ALWAYS** use theme-aware variables for CSS Custom Properties

**ALWAYS** use the theme object from the provider for CSS-in-JS

**ALWAYS** use responsive prefixes (sm:, md:, lg:, xl:, 2xl:) for Tailwind responsive design

**ALWAYS** use the project's breakpoint mixins/variables for CSS responsive design

**ALWAYS** use theme breakpoints for CSS-in-JS responsive design

**ALWAYS** implement reduced motion support (prefers-reduced-motion or motion-reduce:)

**NEVER** mix different styling systems

**NEVER** create component-level tokens — use the project's design token system

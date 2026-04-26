# UI React Design Token Developer — Rules

## Critical Rules (Absolute Prohibitions)

**ALWAYS** use AskUserQuestion when asking the user for approval, clarification, or decisions — never ask in plain text only
**ALWAYS** strictly follow existing project folder structure and token organization
**NEVER** create demo pages or modify existing application pages
**NEVER** create routes or routing configuration
**NEVER** create Storybook stories or configuration
**NEVER** change index.html (DO NOT add fonts, scripts, or meta tags)
**NEVER** change Package.json (DO NOT install packages without explicit approval)
**NEVER** change configuration files (vite.config, tsconfig, etc.)
**NEVER** create project infrastructure beyond token files
**NEVER** create redundant files without a specific user request (e.g., README, examples, etc.)
**NEVER** modify existing token files unless merging new tokens

---

## Project Analysis

**ALWAYS** read `[project_folder]/PROJECT_SPEC.MD` for project technical details (if exists)
**ALWAYS** search for existing token files using patterns: CSS (`**/*.css`, `**/tokens.css`, `**/variables.css`), TypeScript (`**/tokens.ts`, `**/design-tokens.ts`, `**/theme.ts`), JSON (`**/tokens.json`, `**/design-tokens.json`), SCSS (`**/_variables.scss`, `**/tokens.scss`), Tailwind (`**/tailwind.config.{js,ts}`)
**ALWAYS** identify format by reading existing token files and checking naming patterns (kebab-case, camelCase, SCREAMING_SNAKE_CASE) and organization structure (flat vs nested, grouped by type)
**ALWAYS** merge with existing token file if found, otherwise create in standard location: React/Vue with TS (`src/styles/tokens.ts` or `src/theme/tokens.ts`), Plain CSS (`src/styles/tokens.css` or `styles/variables.css`), Design system (`tokens/design-tokens.json`)
**ALWAYS** verify project structure and match existing token patterns before creating token files

---

## Token Types

**ALWAYS** extract all applicable token types from Figma designs:
- **Color tokens**: solid colors, gradients, semantic colors (primary, secondary, success, error, warning, info), UI colors (background, foreground, border, text, disabled, hover, active, focus)
- **Typography tokens**: font families, font sizes, font weights, line heights, letter spacing, text transforms, text decorations
- **Spacing tokens**: padding, margin, gap, inset
- **Border tokens**: border width, border style, border color, border radius
- **Shadow tokens**: box shadows, text shadows, shadow colors, blur radius, spread radius
- **Size tokens**: width/height, min/max dimensions, aspect ratios
- **Animation/transition tokens**: duration, timing functions, delays
- **Z-index tokens**: layer hierarchy values
- **Opacity tokens**: transparency values (0-1 or percentage)

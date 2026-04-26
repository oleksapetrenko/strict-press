# PROJECT_SPEC Template Variable Mapping

Replace these placeholders in `assets/PROJECT_SPEC_TEMPLATE.md` with analyzed data when generating PROJECT_SPEC.MD.

## Core Project
| Placeholder | Source |
|-------------|--------|
| `{{PROJECT_PATH}}` | Absolute path to project |
| `{{ANALYSIS_DATE}}` | Current date |

## Framework & Build
| Placeholder | Source |
|-------------|--------|
| `{{MAIN_FRAMEWORK}}` | e.g., "React", "Vue.js" |
| `{{FRAMEWORK_VERSION}}` | Version from package.json |
| `{{BUILD_TOOL}}` | e.g., "Vite", "Webpack" |
| `{{BUILD_TOOL_VERSION}}` | Version number |
| `{{BUILD_CONFIG}}` | Key build configuration settings |
| `{{BUILD_TOOL_DETAILED}}` | Detailed build tool information |
| `{{PACKAGE_MANAGER}}` | npm, yarn, pnpm, or bun |
| `{{FRAMEWORK_CONFIG}}` | Key config details from vite.config.js, etc. |

## Language & Type System
| Placeholder | Source |
|-------------|--------|
| `{{PRIMARY_LANGUAGE}}` | JavaScript or TypeScript |
| `{{TYPE_SYSTEM}}` | TypeScript version or "None" |
| `{{TS_VERSION}}` | TypeScript version if applicable |
| `{{TS_CONFIG}}` | Key tsconfig.json settings |
| `{{TYPE_CHECKING}}` | TypeScript or "None" |

## Styling
| Placeholder | Source |
|-------------|--------|
| `{{STYLING_METHOD}}` | e.g., "Tailwind CSS", "CSS Modules", "styled-components" |
| `{{CSS_FRAMEWORK}}` | Tailwind, Bootstrap, Material-UI, etc. |
| `{{CSS_PREPROCESSOR}}` | Sass, Less, PostCSS, or "None" |
| `{{STYLING_DETAILS}}` | Configuration and usage patterns |

## Testing
| Placeholder | Source |
|-------------|--------|
| `{{UNIT_TEST_FRAMEWORK}}` | Vitest, Jest, etc. |
| `{{UNIT_TEST_VERSION}}` | Version number |
| `{{UNIT_TEST_CONFIG}}` | Key configuration details |
| `{{E2E_TESTING}}` | Playwright, Cypress, or "Not configured" |
| `{{TEST_UTILITIES}}` | Testing Library, jsdom, etc. |

## Quality Tools
| Placeholder | Source |
|-------------|--------|
| `{{LINTER}}` | ESLint, Stylelint |
| `{{LINTER_VERSION}}` | Version number |
| `{{LINTER_CONFIG}}` | Key rules and plugins |
| `{{FORMATTER}}` | Prettier, etc. |
| `{{FORMATTER_VERSION}}` | Version number |
| `{{FORMATTER_CONFIG}}` | Configuration options |

## Additional Tools
| Placeholder | Source |
|-------------|--------|
| `{{STATE_MANAGEMENT}}` | Redux, Zustand, etc. or "None detected" |
| `{{ROUTING}}` | React Router, Vue Router, etc. or "None detected" |
| `{{FORM_HANDLING}}` | React Hook Form, Formik, etc. or "None detected" |
| `{{HTTP_CLIENT}}` | Axios, TanStack Query, etc. or "fetch API (native)" |
| `{{UTILITIES}}` | List of utility libraries |

## Environment & Dev Experience
| Placeholder | Source |
|-------------|--------|
| `{{ENV_CONFIG}}` | Environment variables and deployment setup |
| `{{DEV_EXPERIENCE_TOOLS}}` | Hot reload, dev server, etc. |
| `{{GIT_HOOKS}}` | Husky, lint-staged, etc. or "None configured" |

## Dependencies & Structure
| Placeholder | Source |
|-------------|--------|
| `{{PROJECT_STRUCTURE}}` | Tree representation of directories |
| `{{PROD_DEPS_COUNT}}` | Number of production dependencies |
| `{{KEY_PROD_DEPS}}` | List of 5-10 most important production dependencies |
| `{{DEV_DEPS_COUNT}}` | Number of development dependencies |
| `{{KEY_DEV_DEPS}}` | List of 5-10 most important development dependencies |
| `{{PATTERNS_AND_CONVENTIONS}}` | Notable architectural patterns, naming conventions, code organization |

## Formatting Guidelines
- Use "Not detected" or "None configured" for missing tools
- Include version numbers where available
- Keep descriptions concise but informative
- Group related tools together
- Prioritize clarity over completeness

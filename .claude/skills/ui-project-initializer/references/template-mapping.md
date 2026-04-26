# PROJECT_SPEC Template Variable Mapping

Replace these placeholders in `assets/PROJECT_SPEC_TEMPLATE.md` with data from interview and scaffold. Use "Not detected" or "None configured" for missing tools.

## Core Project
| Placeholder | Source |
|-------------|--------|
| `{{PROJECT_PATH}}` | Absolute path to project |
| `{{ANALYSIS_DATE}}` | Current date |

## Framework & Build
| Placeholder | Source |
|-------------|--------|
| `{{MAIN_FRAMEWORK}}` | From foundation interview (React, Vue, Next.js) |
| `{{FRAMEWORK_VERSION}}` | Version from package.json |
| `{{BUILD_TOOL}}` | From foundation (Vite, Webpack) |
| `{{BUILD_TOOL_VERSION}}` | Version from package.json |
| `{{BUILD_CONFIG}}` | Key settings from vite.config.js, etc. |
| `{{BUILD_TOOL_DETAILED}}` | Detailed build tool info |
| `{{PACKAGE_MANAGER}}` | From foundation (npm, pnpm, yarn, bun) |
| `{{FRAMEWORK_CONFIG}}` | Key config from vite.config.js, etc. |

## Language & Type System
| Placeholder | Source |
|-------------|--------|
| `{{PRIMARY_LANGUAGE}}` | JavaScript or TypeScript (from foundation) |
| `{{TYPE_SYSTEM}}` | TypeScript version or "None" |
| `{{TS_VERSION}}` | From package.json |
| `{{TS_CONFIG}}` | Key tsconfig.json settings |

## Styling
| Placeholder | Source |
|-------------|--------|
| `{{STYLING_METHOD}}` | From tooling interview |
| `{{CSS_FRAMEWORK}}` | Tailwind, Bootstrap, etc. |
| `{{CSS_PREPROCESSOR}}` | Sass, Less, PostCSS, or "None" |
| `{{STYLING_DETAILS}}` | Config from tailwind.config, etc. |

## Testing
| Placeholder | Source |
|-------------|--------|
| `{{UNIT_TEST_FRAMEWORK}}` | From tooling (Vitest, Jest) |
| `{{UNIT_TEST_VERSION}}` | From package.json |
| `{{UNIT_TEST_CONFIG}}` | Key configuration details |
| `{{E2E_TESTING}}` | Playwright, Cypress, or "Not configured" |
| `{{TEST_UTILITIES}}` | Testing Library, jsdom, etc. |

## Quality Tools
| Placeholder | Source |
|-------------|--------|
| `{{LINTER}}` | ESLint, Stylelint |
| `{{LINTER_VERSION}}` | From package.json |
| `{{LINTER_CONFIG}}` | Key rules and plugins |
| `{{FORMATTER}}` | Prettier |
| `{{FORMATTER_VERSION}}` | From package.json |
| `{{FORMATTER_CONFIG}}` | Configuration options |
| `{{TYPE_CHECKING}}` | TypeScript or "None" |

## Additional Tools
| Placeholder | Source |
|-------------|--------|
| `{{STATE_MANAGEMENT}}` | From packages interview |
| `{{ROUTING}}` | From packages interview |
| `{{FORM_HANDLING}}` | From packages interview |
| `{{HTTP_CLIENT}}` | From packages interview |
| `{{UTILITIES}}` | Utility libraries |

## Environment & Dev Experience
| Placeholder | Source |
|-------------|--------|
| `{{ENV_CONFIG}}` | Environment variables and deployment setup |
| `{{DEV_EXPERIENCE_TOOLS}}` | Hot reload, dev server, etc. |
| `{{GIT_HOOKS}}` | Husky, lint-staged, etc. or "None configured" |

## Dependencies & Structure
| Placeholder | Source |
|-------------|--------|
| `{{PROJECT_STRUCTURE}}` | Tree of scaffolded directories |
| `{{PROD_DEPS_COUNT}}` | Count from package.json |
| `{{KEY_PROD_DEPS}}` | 5-10 key production deps |
| `{{DEV_DEPS_COUNT}}` | Count from package.json |
| `{{KEY_DEV_DEPS}}` | 5-10 key dev deps |
| `{{PATTERNS_AND_CONVENTIONS}}` | Notable patterns from scaffold |

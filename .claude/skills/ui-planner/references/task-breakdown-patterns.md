# Task Breakdown Patterns

Use these patterns to ensure the plan focuses on **Business Requirements** and **Artifact Usage**.

## Global Task Structure
```markdown
- [ ] **Task [N]:** [Allowed Action Verb] - [Specific Subject]
  **Context:** [Source of Truth: Figma URL, API Spec]
  **Requirements:** [Business Logic + Strict Artifact Usage Instructions]
  **Dependency:** [Task N | None]
  **Skill:** [ui-react-design-token-developer | ui-react-component-developer | ui-react-feature-developer | ui-msw-developer]
```

**Skill Assignment:**
- `ui-react-design-token-developer`: For "Implement style design tokens"
- `ui-react-component-developer`: For "Implement shared components" (SHARED components only)
- `ui-react-feature-developer`: For "Implement feature components" (FEATURE components only), "Implement API Client", and "Implement Page(Feature) using artifacts"
- `ui-msw-developer`: For "Implement msw mock data"

**Key Rules:**
- SHARED component requests → Create `Implement shared components` tasks → Use `ui-react-component-developer`
- FEATURE component requests → Create `Implement feature components` tasks → Use `ui-react-feature-developer`
- Feature/page requests → Create `Implement Page(Feature) using artifacts` tasks → Use `ui-react-feature-developer`
- Feature-specific component implementations (e.g., UsersTable using shared Table component) are created by the feature developer as part of feature implementation, NOT as separate component tasks
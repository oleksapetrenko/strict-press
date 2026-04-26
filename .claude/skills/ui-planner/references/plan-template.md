# Plan: [Feature/Component Name]

## Task Breakdown

## Tasks by Skill

### ui-react-design-token-developer

- [ ] **Task 1:** Implement style design tokens
  **Context:** [Main Figma File Link]
  **Requirements:**
  - [Figma URL 1]
  - [Figma URL 2]
    **Dependency:** None
    **Skill:** ui-react-design-token-developer

### ui-react-component-developer

- [ ] **Task 2:** Implement shared components - [Component Name/Group]
  **Context:** [Figma URL with Node ID]
  **Requirements:**
  - **Business Logic:** Component must support [State A] and [State B] as visually defined in Figma. Must handle [Interaction] events.
  - **Artifact Usage:** Strictly use **Design Tokens** from Task 1 for all colors, spacing, and typography.
  - **Verification:** Visuals must match Figma exactly.
  - **Context:** Provide Figma link per component.
    **Dependency:** Task 1
    **Skill:** ui-react-component-developer

### ui-react-feature-developer

- [ ] **Task 3:** Implement feature components - [Component Name/Group]
  **Context:** [Figma URL with Node ID]
  **Requirements:**
  - **Business Logic:** [Feature-specific component requirements, e.g., UsersTable must display user data with sorting]
  - **Artifact Usage:** Use **Design Tokens** (Task 1) and **SHARED Components** (Task 2).
  - **Context:** Provide Figma link per component.
    **Dependency:** Task 1, Task 2
    **Skill:** ui-react-feature-developer

- [ ] **Task 4:** Implement API Client - [Service Name]
  **Context:** [API Spec/Swagger Link]
  **Requirements:**
  - [Link to Open API Spec File OR Raw JSON/Text of Spec]
    **Dependency:** None
    **Skill:** ui-react-feature-developer

- [ ] **Task 5:** Implement Page(Feature) using artifacts - [Page Name]
  **Context:** [Figma URL for Page Layout]
  **Requirements:**
  - **Business Logic:** Assemble the [Page Name] view. User must be able to [User Action].
  - **Artifact Usage:**
    - Layout: Strictly match Figma using **Design Tokens** (Task 1).
    - UI: Use **SHARED Components** (Task 2) and **FEATURE Components** (Task 3) to build the page.
    - Data: Populate using **API Client** (Task 4).
  - **Note:** Feature-specific component implementations (e.g., UsersTable, ProductCard) may be created in Task 3 or as part of this task, using the shared components from Task 2.
    **Dependency:** Task 2, Task 3, Task 4
    **Skill:** ui-react-feature-developer

### ui-msw-developer

- [ ] **Task 6:** Implement msw mock data - [Scope]
  **Context:** [API Spec/Swagger Link]
  **Requirements:**
  - [Link to Open API Spec File OR Raw JSON/Text of Spec]
    **Dependency:** Task 5
    **Skill:** ui-msw-developer
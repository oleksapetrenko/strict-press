# US-[number]: [Short Title]

**Epic:** `[F_ID]` - [FEATURE_NAME]

<!-- Link to specific nodes relevant to this story (?node-id=). If not possible, use original link. -->
**Figma**: [figma link(s)]
<!-- Only include the Full Page line for UI stories when a full page layout URL is available. -->
**Full Page** (**IMPORTANT:** contents are too big, use only `get_screenshot` for layout reference): [full page figma link]

## Description

As a [role], I want [goal], so that [benefit].

[Additional context from specs]

## Acceptance Criteria

<!-- Given-When-Then format. Each AC independently testable. -->

1. **[AC-1.1]**: **Given** [precondition], **When** [trigger], **Then** [outcome]
2. **[AC-1.2]**: **Given** [precondition], **When** [trigger], **Then** [outcome]
3. **[AC-1.3]**: **Given** [precondition], **When** [trigger], **Then** [outcome]

## Edge Cases

<!-- Boundary conditions, error states, unusual scenarios. -->

- **[Scenario]**: [Expected behavior]
- **[Scenario]**: [Expected behavior]

## OpenAPI Spec

<!--
Include ONLY relevant endpoints for this story.
Must have: paths, operationId, parameters, responses.

IMPORTANT: Every $ref used in paths MUST be defined in a components/schemas section.
The spec must be self-contained — no unresolved references.

Structure:
  paths:
    /endpoint:
      method: ...
  components:
    schemas:
      SchemaName:
        type: object
        properties: ...
-->

```yaml
[relevant OpenAPI spec YAML]
```

## Data Models

<!--
Include ONLY the domain entities directly relevant to this story in DBML format.
Each included entity MUST be defined completely (all fields and relationships) — not just the fields used by this story.

DBML reference: https://dbml.dbdiagram.io/docs/
- Table for entities, Enum for enumerated types
- Constraints: [pk], [not null], [unique], [default: 'value']
- Foreign keys: [ref: > other_table.id]

DO NOT include:
- Entities not read or written by this story's endpoints
- UI component props (e.g., TableColumn, StatusColors)
- Form validation schemas (e.g., CreateFormData)
- Client-side state (e.g., FilterState, SortConfig)

Only domain entities and their relationships, scoped to this story.
-->

```dbml
[domain entities relevant to this story, each with complete field definitions]
```

## Validation Strategy

<!-- How to test this story. -->

[Describe how it can be tested]

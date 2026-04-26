# Feature Breakdown Checklist: [FEATURE_NAME]

**Feature ID:** `[F_ID]`
**Feature Name:** `[FEATURE_NAME]`

## Description

<!--
Business context: Why this feature exists, what problem it solves, who benefits.
Keep it concise - 2-3 sentences maximum.
-->

[Business context and value proposition]

## User Stories

- [ ] US-1: [Short Title] (`./stories/us-1.md`)
- [ ] US-2: [Short Title] (`./stories/us-2.md`)

## Story Dependencies

<!-- Which stories block other stories. Use "None" if no dependencies. -->

| Story | Blocked by | Blocks |
| ----- | ---------- | ------ |
| US-1  | None       | US-2   |
| US-2  | US-1       | None   |

## Functional Requirements

<!--
Define system and user behaviors using RFC-style keywords:
- **System MUST**: Non-negotiable backend/system behaviors. Feature is incomplete without these.
- **User MUST**: Mandatory user actions or inputs required for the system to work correctly.
- **User CAN**: Optional capabilities or alternative paths available to the user.

Each requirement should be specific, testable, and independent.

❌ BAD:
- Too vague: "System MUST be fast" → ✅ "System MUST return results within 500ms"
- Implementation details: "System MUST use PostgreSQL" → ✅ "System MUST persist data reliably"
- Multiple behaviors: "System MUST validate, save, and notify" → ✅ Split into 3 separate requirements
- Missing subject: "MUST validate input" → ✅ "System MUST validate input"
- Wrong keyword: "User CAN provide name" (when required) → ✅ "User MUST provide name"
- Not testable: "System MUST handle errors properly" → ✅ "System MUST display error message when API fails"

-->

- System MUST [behavior or capability, ex: "validate the input before processing"]
- System MUST [behavior or capability, ex: "enforce role-based access control"]
- System MUST [behavior or capability, ex: "supports rollback on failed transactions"]
- System SHOULD [recommended behavior, ex: "cache tenant list for 5 minutes"]

- User MUST [capability or requirement, ex: "provide all required form fields"]
- User MUST [capability or requirement, ex: "confirm destructive actions"]
- User CAN [optional behavior, ex: "log out at any time"]
- User CAN [optional behavior, ex: "upload supported file types"]
- User CAN [optional behavior, ex: "view system notifications"]
- User SHOULD [recommended action, ex: "review changes before confirming"]

## Non-functional Requirements

<!--
Define quality attributes with measurable targets using format:
[quality attribute] measured by [metric] meet [target value] under [conditions]

Each requirement should be specific and measurable.

Performance
  ❌ Bad: System should be fast
  ✅ Good: System SHALL respond within 200ms for 95% of requests under normal load

Scalability
  ❌ Bad: System should handle many users
  ✅ Good: System SHALL support 10,000 concurrent users during peak hours

Availability
  ❌ Bad: System should be highly available
  ✅ Good: System SHALL maintain 99.9% monthly uptime in production

Reliability
  ❌ Bad: System should not lose data
  ✅ Good: System SHALL ensure zero data loss during planned restarts
-->

- [quality attribute] measured by [metric] MUST meet [target value] under [conditions]
- [quality attribute] measured by [metric] MUST meet [target value] under [conditions]
- [quality attribute] measured by [metric] MUST meet [target value] under [conditions]

## Assumptions & Constraints

### Technical Assumptions
- [Assumption about infrastructure, APIs, data availability]

### Business Assumptions  
- [Assumption about user behavior, business rules]

### Out of Scope
- [Explicit exclusions to prevent scope creep]
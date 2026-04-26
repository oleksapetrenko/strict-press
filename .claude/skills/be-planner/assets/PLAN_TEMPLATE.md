# Implementation Plan: [Feature Name]

## Status
- Phase 1: Implementation [ ] Pending
- Phase 2: Validation [ ] Pending
- Phase 3: Deliverable [ ] Pending

## Overview
[2–4 sentence summary of what this plan accomplishes and its key objectives]

## Requirements
- [ ] [Functional requirement: behavior / contract / data]
- [ ] [Non-functional requirement: performance / security / reliability]
- [ ] [Operational requirement: monitoring / logging / limits (if needed)]

## Implementation Steps

### Phase 1: Implementation

1. [ ] **[Outcome-focused step name]**
   - Action: Implement [feature behavior] with [key requirements/constraints]; follow existing project patterns
   - Why: [Reason this outcome is needed]
   - Dependencies: None / Requires step X
   - Risk: Low/Medium/High

2. [ ] **[Outcome-focused step name]**
   - Action: Implement [API endpoint / integration / validation] ensuring [error handling + contract]; API contract specification: 
   ```yaml
   ...
   ```
   Follow existing project patterns
   - Why: [Reason this outcome is needed]
   - Dependencies: Requires step 1
   - Risk: Low/Medium/High

3. [ ] **[Outcome-focused step name]**
   - Action: Implement [supporting capability] (e.g., aggregation rules, access checks, caching if mandated) aligned with requirements
   - Why: [Reason this outcome is needed]
   - Dependencies: None / Requires step X
   - Risk: Low/Medium/High

### Phase 2: Validation
- [ ] Validate API contract with specification (inputs/outputs, status codes, error mapping)
- [ ] Validate integration with data sources under realistic volumes/time windows
- [ ] Validate security/access control expectations
- [ ] Review observability (logs/metrics) if required
- [ ] Peer code review completed

### Phase 3: Deliverable
- [ ] Final summary provided (what changed, how to verify, any known limitations)

## Testing Strategy
- Unit tests: [Key behaviors/rules to cover — calculations, transformations, validation]
- Integration tests: [Key flows — endpoint ↔ data sources, contract validation, error cases]
- E2E tests: [Key consumer journeys, if applicable]

## Risks & Mitigations

- **Risk**: [Description of potential risk]
  - Mitigation: [How to address or prevent this risk]

- **Risk**: [Description of another potential risk]
  - Mitigation: [How to address or prevent this risk]

## Success Criteria
- [ ] [Concrete verification: endpoint returns correct shape for sample inputs]
- [ ] [Concrete verification: invalid inputs produce expected status + error body]
- [ ] [Concrete verification: performance/limits meet stated requirements (if applicable)]

# Strict Press — Genkit + MCP Architecture Design

**Date:** 2026-04-27  
**Status:** Approved design, pending implementation plan  
**Scope:** Define the target architecture for LLM-assisted workout ingestion, Firestore persistence, and assistant integrations while keeping the project open source.

## 1. Decision Summary

Strict Press should not be treated primarily as an MCP product, and it should not be implemented as a client-side Firebase AI Logic chat app with direct writes to Firestore.

The product should be defined as:

- an open-source training log application
- with a first-party app interface for workout logging
- using LLM-assisted ingestion to normalize unstructured workout text
- storing canonical structured data in Firestore
- exposing assistant integrations such as MCP as optional but first-class adapters

The recommended architecture is:

- a **canonical domain service** that owns schema validation, write rules, normalization boundaries, and Firestore writes
- a **Genkit-based AI orchestration layer** for first-party app chat ingestion using Gemini
- a **remote MCP adapter** for Claude and any compatible external assistants
- a **web app** as the primary user interface

This is the preferred approach because it supports both of the product goals that matter for v1:

- first-party logging through the app
- first-class external assistant access from day one

without making either Genkit or MCP the center of the architecture.

## 2. Architecture Principles

### 2.1 Product Boundary

The core product is a workout logging system with LLM-assisted ETL into Firestore.

The system is not primarily:

- a Claude plugin
- an MCP server with a thin UI
- a Gemini demo chat app

The primary value of the system is:

- collecting messy free-form workout notes
- turning them into clean and unified structured records
- preserving enough traceability to inspect and correct model mistakes
- making the stored data reusable by the app and by external assistants

### 2.2 Separation of Responsibilities

The architecture must enforce these boundaries:

- the **LLM proposes** structured data
- deterministic code **validates and normalizes** it
- the domain service **decides what is canonical**
- Firestore writes happen **only after schema and domain checks**

The LLM must not be the system of record and must not directly own persistence logic.

### 2.3 Open-Source Constraint

The architecture must remain usable and understandable even if a contributor never uses Claude Desktop, Claude Mobile, or ChatGPT connectors.

That means:

- the first-party app must remain the primary supported path
- the domain layer must be independent from any one model vendor
- assistant integrations must be adapters, not the core runtime assumption

## 3. Evaluated Approaches

### 3.1 Genkit-first, MCP-secondary

This approach would use Genkit as the main ingestion path and treat MCP as an optional later integration.

**Pros**

- best mobile and app UX
- simpler initial delivery
- clean backend ownership of ingestion

**Cons**

- external assistants become second-class at launch
- does not satisfy the requirement that both app and assistants matter in v1

### 3.2 MCP-first, App-as-thin-client

This approach would make the remote MCP server the canonical interface, with the app mostly acting as another MCP consumer.

**Pros**

- one tool protocol surface
- good conceptual symmetry across assistants

**Cons**

- MCP is a tool protocol, not a complete ingestion product architecture
- poor fit for first-party mobile/web UX
- couples product direction to external assistant platform support
- makes ambiguity handling and review UX harder

### 3.3 Canonical Domain Service with Two Adapters

This approach uses one shared server-side domain layer, with separate Genkit and MCP adapters on top.

**Pros**

- supports both app-first and assistant access
- one canonical write path regardless of transport
- easier debugging and auditability
- lower risk of vendor lock-in
- cleaner fit for open source

**Cons**

- requires more deliberate separation between layers
- slightly more design work up front

### 3.4 Chosen Approach

Approach 3 is the target design.

## 4. Target Service Split

The system should be split into four layers.

### 4.1 Domain Core

Responsibilities:

- canonical schemas for sessions, drafts, lifts, programs, and audit artifacts
- deterministic validation logic
- alias resolution and normalization helpers
- collision handling and overwrite policy
- Firestore transaction orchestration
- lift state recomputation and related derived updates
- audit logging

Constraints:

- no model SDK usage
- no chat transport logic
- no MCP transport knowledge

### 4.2 AI Orchestration Layer

Responsibilities:

- Genkit flows for Gemini-powered parsing and normalization
- structured extraction from free-form workout text
- clarification prompts when fields are missing or ambiguous
- confidence scoring and review flags
- model version and prompt version tracking

Constraints:

- may create or update drafts
- must not write canonical session documents directly

### 4.3 Transport Adapters

Two adapters are required for v1.

**First-party app chat adapter**

- serves the web app chat workflow
- accepts free-form logging input
- supports multi-turn clarification
- returns draft state and commit readiness

**Remote MCP adapter**

- exposes read tools for Claude and compatible platforms
- may expose narrow draft creation and strict write tools
- should avoid broad free-form ingestion writes in v1

Both adapters must call the same domain operations for draft validation and session commit.

### 4.4 Persistence and Projections

Firestore remains the source of truth.

Persistence responsibilities:

- private canonical session storage
- draft and ingestion trace storage
- derived current-lift ledgers
- optional public projections and analytics projections

## 5. Recommended Request Flows

### 5.1 First-party App Chat Flow

1. User sends free-form workout text in the app.
2. Genkit/Gemini produces a structured draft candidate.
3. The domain core validates the draft.
4. If required data is missing or ambiguous, the app asks follow-up questions.
5. If confidence is low or validation fails, the draft is marked for review.
6. After confirmation, the domain core commits the canonical session to Firestore.
7. Derived lift state is updated transactionally.

### 5.2 MCP Flow

1. External assistant calls a read tool or draft-oriented tool.
2. MCP adapter invokes domain operations.
3. The domain core returns structured results, validation failures, or commit outcomes.
4. If write capability is enabled, commit still occurs only through the domain core.

## 6. V1 Scope

V1 should ship a narrow but complete product slice.

### 6.1 Include in V1

- first-party web chat for workout logging
- Genkit/Gemini normalization flow
- deterministic draft validation
- explicit draft review and edit before commit when needed
- canonical session commit into Firestore
- read-side web history views
- remote MCP read tools
- optionally one strict MCP write path if it uses the same draft/commit boundary

### 6.2 Exclude or Defer from V1

- broad free-form assistant-side ingestion with automatic writes
- multi-provider orchestration as a first-class product feature
- biometrics ingestion
- advanced program authoring UX
- broad public profile and social features
- deep optimization for both Claude and ChatGPT custom integrations at launch

The primary risk in v1 is ambiguity management, not model API access.

Therefore the architecture must optimize for:

- one canonical ingestion pipeline
- one stable storage schema
- one clear human review loop
- one narrow external assistant boundary

## 7. Draft-Centric Data Model

The ingestion architecture should be draft-based rather than direct-write.

### 7.1 Required Artifacts

The system should preserve three different truths:

- the original user input
- the model-produced normalized draft
- the final canonical committed session

This is necessary for debugging, improving prompts, and understanding model mistakes.

### 7.2 Proposed Collections

#### `ingestion_threads`

Purpose:

- represent one user logging conversation or ingestion session

Suggested fields:

- `uid`
- `status`
- `title`
- `created_at`
- `updated_at`
- `last_draft_id`

#### `ingestion_messages`

Purpose:

- immutable record of user messages and assistant clarification turns

Suggested fields:

- `thread_id`
- `role`
- `content`
- `created_at`
- `source`

#### `session_drafts`

Purpose:

- store structured candidates before commit

Suggested fields:

- `uid`
- `thread_id`
- `raw_inputs`
- `normalized_payload`
- `missing_fields`
- `confidence`
- `validation_errors`
- `requires_review`
- `model_provider`
- `model_name`
- `prompt_version`
- `status`
- `created_at`
- `updated_at`

#### `sessions`

Purpose:

- store canonical committed training records

Constraint:

- only domain-validated commits can create or overwrite these documents

#### `lifts`

Purpose:

- store derived current lift state and progression data

### 7.3 Simpler Alternative

If implementation speed becomes the main constraint, `ingestion_threads` and `ingestion_messages` may be collapsed into a single draft document with embedded history.

This is acceptable only as a simplification tradeoff. It is not the preferred long-term design because it weakens auditability and future UX flexibility.

## 8. API and Tool Boundaries

### 8.1 First-party App API

Recommended endpoints:

- `POST /chat/threads`
- `POST /chat/threads/:id/messages`
- `GET /chat/threads/:id`
- `POST /session-drafts/:id/revise`
- `POST /session-drafts/:id/commit`

### 8.2 Internal Domain Operations

Recommended internal operations:

- `normalizeSessionInput(rawText, context)`
- `validateSessionDraft(draft)`
- `commitSessionDraft(draftId, userDecision?)`
- `recomputeLiftState(uid, affectedLiftIds)`

### 8.3 MCP Tool Surface for V1

Recommended tools:

- `get_session`
- `list_sessions`
- `get_lift`
- `list_lifts`

Optional narrow write tools:

- `create_session_draft`
- `commit_session_draft`

Avoid in v1:

- a generic free-form chat tool that accepts arbitrary workout prose and writes directly to Firestore

The MCP adapter should not call the same streaming chat endpoint used by the first-party app. The app chat and MCP transports should remain separate adapters over the same domain operations.

## 9. Risks and Countermeasures

### 9.1 Risk: LLM Overreach

If the LLM is allowed to directly own persistence or business decisions, the system will drift and become prompt-coupled.

Countermeasure:

- keep all canonical writes behind deterministic validation and domain commit logic

### 9.2 Risk: Assistant Platform Dependency

If the product depends too heavily on one assistant vendor’s runtime or connector support, usability and adoption become hostage to platform decisions.

Countermeasure:

- make the first-party app the primary supported path
- keep external assistant support as adapters over the same backend

### 9.3 Risk: Debuggability

If only the final normalized session is stored, parser and prompt errors will be hard to inspect.

Countermeasure:

- store raw input, draft output, validation state, and final canonical result separately

### 9.4 Risk: V1 Scope Sprawl

Trying to perfect app chat, Claude integration, ChatGPT integration, biometrics, and social features in one release would likely produce three unstable surfaces instead of one reliable system.

Countermeasure:

- keep v1 centered on workout ingestion, canonical storage, and narrow read-side integrations

## 10. Final Recommendation

Strict Press should adopt a **domain-core-centered architecture** with:

- **Genkit + Gemini** for first-party app ingestion
- **remote MCP** for assistant integrations
- **Firestore** as the canonical store
- **draft-before-commit ingestion** as the mandatory write boundary

The core architecture should be treated as:

- app-first for usability
- adapter-friendly for assistant compatibility
- deterministic at the persistence boundary
- open-source friendly by avoiding product dependence on any single assistant client

## 11. Implementation Direction

The next step after approval of this design is to write a concrete implementation plan that:

- maps the current repository code to the target architecture
- identifies what to keep from the current MCP server
- defines the new domain core package boundaries
- defines the Genkit integration points
- sequences migration from direct chat/write coupling to draft/commit flows

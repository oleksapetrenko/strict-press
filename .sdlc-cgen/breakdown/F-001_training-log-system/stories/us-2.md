# US-2: Implement and Deploy Firestore Security Rules

**Epic:** `F-001` - training-log-system

## Description

As a system, I want Firestore security rules that enforce ownership isolation and public-read semantics, so that no user can read another user's private data and the public-mirror pattern is structurally enforced at the database level.

## Acceptance Criteria

1. **[AC-2.1]**: **Given** a session document exists for user Alice, **When** user Bob (authenticated, different uid) attempts a GET, **Then** Firestore denies the read.
2. **[AC-2.2]**: **Given** a session document exists for user Alice, **When** an unauthenticated request attempts a GET, **Then** Firestore denies the read.
3. **[AC-2.3]**: **Given** a public profile exists at `/public_profiles/alice`, **When** an unauthenticated GET is made, **Then** Firestore allows the read.
4. **[AC-2.4]**: **Given** an authenticated user, **When** they attempt a SET on `/public_profiles/alice`, **Then** Firestore denies the write.
5. **[AC-2.5]**: **Given** an invite code document exists, **When** an unauthenticated GET-by-exact-ID is made, **Then** Firestore allows the read (to support anonymous signup validation).
6. **[AC-2.6]**: **Given** a non-admin authenticated user, **When** they attempt to LIST `/invite_codes`, **Then** Firestore denies the operation.
7. **[AC-2.7]**: **Given** a user in `/admins/{uid}`, **When** they attempt to WRITE an invite code, **Then** Firestore allows the write.
8. **[AC-2.8]**: **Given** any client (authenticated or not), **When** they attempt to read or write `/mcp_tokens/{token}`, **Then** Firestore denies the operation.

## Edge Cases

- **isAdmin() check**: Requires an existence check on `/admins/{request.auth.uid}`. If the admins document is missing, `isAdmin()` returns false and no error is thrown.
- **Wildcard sub-collection rule**: `match /{collection}/{docId=**}` under `/users/{uid}` must cover all sub-collections (sessions, lifts, biometrics, raw_workouts, protocol, sharing) without enumerating them individually.
- **Unauthenticated `request.auth`**: Rules that call `request.auth.uid` without an `isSignedIn()` guard throw a rules evaluation error — guard must be applied correctly.

## OpenAPI Spec

Not applicable — this story produces Firestore security rules, not REST endpoints.

## Data Models

```dbml
Table users {
  uid  varchar [pk, not null]
}

Table sessions {
  doc_id  varchar [pk]
  uid     varchar [not null, ref: > users.uid]
}

Table lifts {
  doc_id  varchar [pk]
  uid     varchar [not null, ref: > users.uid]
}

Table public_profiles {
  username varchar [pk]
}

Table invite_codes {
  code       varchar   [pk]
  issued_by  varchar   [not null, ref: > users.uid]
  used_by    varchar   [ref: > users.uid]
}

Table admins {
  uid  varchar [pk, ref: > users.uid]
}

Table mcp_tokens {
  token  varchar [pk]
  uid    varchar [not null, ref: > users.uid]
}
```

## Validation Strategy

Run the security rules test suite with the Firebase Firestore emulator: `npm run test:rules`. All 21 tests must pass. After deploying to the real project (`firebase deploy --only firestore:rules`), verify in the Firestore Rules Playground that a GET on `/users/{your_uid}/sessions/1` is denied for an unauthenticated context.

# US-7: User Authentication and Sign-In

**Epic:** `F-001` - training-log-system

## Description

As an athlete, I want to sign in to the web app using my Firebase account, so that I can view my private training data in the browser with the same security guarantees as the MCP server.

## Acceptance Criteria

1. **[AC-7.1]**: **Given** the web app, **When** an unauthenticated user visits any auth-gated route, **Then** they are redirected to `/login`.
2. **[AC-7.2]**: **Given** the `/login` page, **When** a user completes Google OAuth sign-in, **Then** Firebase Auth creates/reuses their session and they are redirected to `/today`.
3. **[AC-7.3]**: **Given** a signed-in user, **When** they visit `/login`, **Then** they are redirected to `/today` immediately.
4. **[AC-7.4]**: **Given** a signed-in user, **When** they sign out, **Then** the Firebase session is cleared and they are redirected to `/login`.
5. **[AC-7.5]**: **Given** a signed-in user without an entry in `/users/{uid}`, **When** they land on the app, **Then** they are shown an error page explaining their account setup is incomplete (not a blank crash).

## Edge Cases

- **Auth state hydration**: On first load, the SvelteKit app must wait for `onAuthStateChanged` to resolve before rendering auth-gated content — avoids a flash of the login screen for already-authenticated users.
- **Token expiry**: Firebase ID tokens expire after 1 hour; the Firebase SDK handles silent refresh automatically. No manual refresh logic needed.
- **Account without invite path**: A Firebase Auth user who signed up without going through the invite flow has no `/users/{uid}` document. The app must handle this gracefully.

## OpenAPI Spec

Not applicable — authentication is handled entirely via the Firebase Auth SDK (client-side) and Firebase security rules (server-side).

## Data Models

```dbml
Table users {
  uid            varchar   [pk, note: 'Firebase Auth uid']
  username       varchar   [not null, unique]
  display_name   varchar   [not null]
  email          varchar   [not null]
  language       varchar   [not null, default: 'uk']
  created_at     timestamp [not null]
}
```

## Validation Strategy

Open the web app in an incognito window — verify redirect to `/login`. Complete Google sign-in — verify redirect to `/today`. Refresh the page — verify the user remains authenticated (no re-login required). Click sign out — verify redirect to `/login` and the Firestore reads fail (security rules deny unauthenticated access).

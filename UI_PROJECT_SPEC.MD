# Training Log System — Frontend UI Project Specification

**Project Type:** Pre-Implementation SvelteKit SPA  
**Status:** Phase 4+ (frontend cannot start until Phase 1–3 backend complete)  
**Created:** 2026-04-26  

---

## 1. Executive Summary

This is a **pre-implementation specification** for the frontend of the Training Log system. No frontend code exists yet. This document defines the planned tech stack, route architecture, authentication model, data access patterns, and key UI stories for all implementation agents to follow.

The frontend is a single-page application (SPA) built with **SvelteKit** that connects to **Firestore** via the Firebase client SDK. It implements both auth-gated views (own private training data) and public-profile views (unauthenticated, SSR-friendly).

---

## 2. Project Structure

### Deployment Target

```
packages/web/                       ← SvelteKit app (or web/ at repo root)
  src/
    routes/                         ← SvelteKit route tree
    lib/
      auth/                         ← Firebase Auth utilities
      firestore/                    ← Firestore client & types
      components/                   ← Reusable UI components
      stores/                        ← Svelte stores for auth state, user data
    app.html
    app.css
  static/
  svelte.config.js
  vite.config.ts
  tsconfig.json
  package.json
```

**Hosting:** Firebase Hosting (single `npm run build` → `firebase deploy` workflow)

---

## 3. Tech Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Framework** | SvelteKit | latest | Web framework; hybrid SPA/SSR |
| **Language** | TypeScript | latest | Type safety across all code |
| **Auth** | Firebase Auth SDK | v9+ (compat) | Client-side authentication |
| **Database** | Firestore client SDK | v9+ (compat) | NoSQL reads for auth-gated views |
| **Styling** | CSS/TailwindCSS (optional) | latest | Component styling |
| **Charts** | Chart.js or ECharts | latest | Lift progression & biometrics trends |
| **State** | Svelte stores + Svelte 5 context | built-in | Auth state, user data, loading states |
| **HTTP** | SvelteKit fetch + fetch API | built-in | Admin API calls (upload, invites, etc.) |
| **Deployment** | Firebase Hosting | via CLI | Static + serverless functions |

### Key Decisions

- **No React, Vue, or Angular**: SvelteKit chosen for lightweight bundle and reactive primitives.
- **Firestore client SDK only**: Web app reads from Firestore; MCP server (backend) writes. Web app never modifies session/lift data (read-only for authenticated users' own data).
- **Hybrid SSR/SPA**: Public routes (`/profile/[username]`, `/community`) use server-side rendering for SEO and initial load performance. Auth-gated routes are SPA-style (client renders after auth).
- **No build-time code generation**: Data shapes come from Firestore docs; TypeScript types are hand-written or generated from DBML.
- **Minimal dependencies**: Prefer SvelteKit + Firebase SDKs + a single chart library. Avoid large component libraries unless design requires.

---

## 4. Route Structure

### Auth-Gated Routes (sign-in required)

All routes below require `onAuthStateChanged` to resolve with a non-null user AND a valid `/users/{uid}` Firestore document. Unauthenticated users are redirected to `/login`.

#### `/login` (unauthenticated)

- **Purpose**: Firebase Auth sign-in gate.
- **Auth state**: Unauthenticated.
- **UI**: "Sign in with Google" button. If already authenticated, redirect to `/today`.
- **Flow**: Google OAuth → Firebase Auth creates/reuses session → redirect to `/today`.
- **Error handling**: Show error if auth fails or user has no `/users/{uid}` doc (account setup incomplete).

#### `/today` (authenticated)

- **Purpose**: Quick at-a-glance view of today's session or most recent session.
- **Auth state**: Authenticated, with valid `/users/{uid}`.
- **Data source**: Firestore `/users/{uid}/sessions/*` (ordered by `date` DESC, limit 1).
- **UI**: Displays date, all lift names, sets/weights, pain flag (💢), notes. Loading skeleton while fetching.
- **Empty state**: "No sessions yet" message if user has zero sessions.
- **No session today**: "Most recent session: [date]" message if today has no session.
- **User story**: US-8

#### `/sessions` (authenticated)

- **Purpose**: Timeline of all training sessions.
- **Auth state**: Authenticated.
- **Data source**: Firestore `/users/{uid}/sessions/*` (paginated or all-at-once for <1000 docs).
- **UI**: List or card grid showing date, session summary, pain flag. Click row → navigate to `/sessions/[day_num]`.
- **Features**: Optional filter by date range, sort by date (newest first).
- **User story**: US-9 (referenced in architecture)

#### `/sessions/[day_num]` (authenticated)

- **Purpose**: Detailed view of a single training session.
- **Auth state**: Authenticated.
- **URL params**: `[day_num]` = session document ID (e.g., `123`).
- **Data source**: Firestore `/users/{uid}/sessions/{day_num}`.
- **UI**: Full session content (warmup, WOD, notes, all lifts with sets, pain/spine flags, symptom notes). Breadcrumb → back to `/sessions`.
- **User story**: US-9 (referenced in architecture)

#### `/lifts` (authenticated)

- **Purpose**: Index of all lifts the user has ever logged.
- **Auth state**: Authenticated.
- **Data source**: Firestore `/users/{uid}/lifts/*`.
- **UI**: List of lift names with current working weight, rule status (building/controlled/ready_to_progress), PR, sessions at current weight.
- **Interactions**: Click a lift name → navigate to `/lifts/[lift_id]`.
- **User story**: US-10 (referenced in architecture)

#### `/lifts/[lift_id]` (authenticated)

- **Purpose**: Drill-down view of a single lift with progression history and trend chart.
- **Auth state**: Authenticated.
- **URL params**: `[lift_id]` = lift document ID (e.g., `back_squat`).
- **Data source**: Firestore `/users/{uid}/lifts/{lift_id}` + `/users/{uid}/sessions/*` (filter by lift_id).
- **UI**: 
  - Current working weight, PR, rule status, sessions at current weight.
  - Time-series line chart showing weight progression (weight vs. date or session number).
  - Table of all sessions this lift appeared in (date, weight, reps, pain_noted).
  - Visual pain-flag indicator for sessions where this lift had pain.
- **Chart library**: Chart.js or ECharts.
- **User story**: US-10

#### `/upload` (authenticated)

- **Purpose**: Upload FIT file for biometrics ingest.
- **Auth state**: Authenticated.
- **UI**:
  - File input (accepts .fit).
  - Vendor selector (suunto, garmin, polar).
  - "Upload" button.
  - Status indicator: "Processing..." (polling `/biometrics/upload/{raw_workout_id}/status`) → "Done — biometrics recorded for [date]".
- **Error handling**: File size >50 MB → "File too large". Unsupported vendor → "Format not supported".
- **POST**: Multipart to `POST /biometrics/upload` with auth token in header.
- **User story**: US-17

#### `/settings/sharing` (authenticated)

- **Purpose**: Control per-field public-profile sharing opt-ins.
- **Auth state**: Authenticated.
- **Data source**: Firestore `/users/{uid}/sharing`.
- **UI**:
  - Master toggle: "Make profile public" (default: off). When off, all per-field toggles are disabled.
  - Per-field toggles: display_name, bio, total_sessions, sessions_per_week_avg, current_lifts, all_time_prs, age_group, location, streak_days_since_last_pain.
  - "Save" button → writes to `/users/{uid}/sharing`.
  - Live preview panel: shows what the public profile card looks like with current settings.
  - Static "What can never be shared" section: lists pain flags, session content, biometrics, body weight, specific dates.
- **User story**: US-13

#### `/admin/invites` (admin-only)

- **Purpose**: Admin invite code management.
- **Auth state**: Authenticated + `/admins/{uid}` exists in Firestore.
- **Access control**: Page load checks `/admins/{uid}`; if absent, redirect to `/today`.
- **Data source**: Firestore `/invite_codes/*` + calls `GET /admin/invites` REST endpoint (authenticated with ID token).
- **UI**:
  - "Create Invite" button → modal with optional note & expiry days → submits `POST /admin/invites`.
  - List of invites: code (copyable), issued_at, issued_by (username or display name), note, used_by (if used), expires_at.
  - Status badge: "Unused", "Used by [username]", "Expired".
  - "Revoke" button (disabled if used/expired) → confirmation → `POST /admin/invites/{code}/revoke`.
- **User story**: US-12

#### `/biometrics` (authenticated)

- **Purpose**: HRV, sleep, recovery trends dashboard.
- **Auth state**: Authenticated.
- **Data source**: Firestore `/users/{uid}/biometrics/*` + `/users/{uid}/sessions/*`.
- **UI**:
  - Chart showing HRV RMSSD, sleep hours, recovery score as separate series (line or area chart, last 30 days default).
  - Date range selector: last 30 / 90 / 180 days.
  - Sessions with pain_flag: true marked on x-axis (red dot or flag icon).
  - Tooltip on hover: show all available fields for that date.
  - Empty state: "No biometrics recorded yet" with link to `/upload`.
- **Chart library**: Chart.js or ECharts.
- **User story**: US-18

### Public Routes (unauthenticated, SSR-friendly)

#### `/signup` (unauthenticated)

- **Purpose**: Invite-only signup flow.
- **Auth state**: Unauthenticated.
- **URL params**: `?code=<invite_code>` (optional in URL, can also be pasted/entered).
- **Flow**:
  1. User enters or pastes invite code → frontend reads `/invite_codes/{code}` (anonymous read permitted by security rules).
  2. If valid (not used, not expired), show form: email (auto-filled from Google Auth), username, password.
  3. User clicks "Sign Up" → Firebase Auth creates account → `onCreate` function runs atomically.
  4. Redirect to `/today`.
- **Validation**: Username 3–20 chars, starts with letter, alphanumeric + dash + underscore, lowercase only. Real-time check against `/usernames` collection.
- **Error handling**: Code already used → "Invite code already used". Code expired → "Invite code expired". Username taken → "Username not available".
- **User story**: US-11

#### `/profile/[username]` (unauthenticated, SSR)

- **Purpose**: Public athlete profile card.
- **Auth state**: Unauthenticated (but SSR-rendered server-side for SEO).
- **URL params**: `[username]` = username string.
- **Data flow**:
  1. On server: read `/usernames/{username}` to resolve uid.
  2. On server: read `/public_profiles/{username}` (world-readable).
  3. Render static card with opted-in fields only.
- **UI**: Displays only fields the user has opted-in to share. Gracefully omits fields not in `/public_profiles`. No charts, no session details, no biometrics.
  - Example: display_name, bio, total_sessions, sessions_per_week_avg, current_lifts (map of lift_id → {weight_kg, rule_status}), all_time_prs (map of lift_id → {weight_kg}), age_group.
- **Error handling**: Username not found → 404 page. `/public_profiles/{username}` doesn't exist (user hasn't published) → "Profile not public" message.
- **User story**: US-15 (referenced in architecture)

#### `/community` (unauthenticated, SSR)

- **Purpose**: Public athlete directory.
- **Auth state**: Unauthenticated (SSR).
- **Data flow**: On server: paginate `/public_profiles` (all docs with `is_public: true`), sorted by total_sessions DESC (most active first).
- **UI**:
  - Grid or list of profile cards, same shape as `/profile/[username]`.
  - Search by username (client-side filtering or server pagination).
  - Sort options: total sessions, sessions per week, most recently updated.
  - Click a card → navigate to `/profile/[username]`.
- **Empty state**: "Community is empty" if no public profiles exist.
- **User story**: US-16 (referenced in architecture)

---

## 5. Authentication & Authorization

### Auth Flow

1. **Initial load**: `onAuthStateChanged` listener fires on app mount (in `src/app.svelte` or a layout).
2. **Unauthenticated user**: Listener resolves with `null` → check if route is auth-gated. If yes, redirect to `/login`. If no (public route), continue.
3. **Authenticated user**: Listener resolves with `User` → check if `/users/{uid}` exists in Firestore.
   - If exists: User is fully set up, proceed.
   - If missing: Show "Account setup incomplete" error (account was created in Auth but `onCreate` function failed). Offer to sign out and retry.
4. **Admin routes**: After auth check, also check `/admins/{uid}` existence. If missing, redirect to `/today`.

### Auth State Management

Store auth state in a Svelte store (or Svelte 5 context):

```typescript
// src/lib/stores/auth.ts
import { writable } from 'svelte/store';
import { onAuthStateChanged, User } from 'firebase/auth';

export const authUser = writable<User | null>(null);
export const authLoading = writable(true);

export function initializeAuth(auth) {
  onAuthStateChanged(auth, (user) => {
    authUser.set(user);
    authLoading.set(false);
  });
}
```

Use this store in layout files to conditionally render or redirect.

### Firestore Security Rules Shape

The web app relies on Firestore security rules to enforce access control:

```
match /users/{uid}/**
  allow read, write: if request.auth.uid == uid;

match /public_profiles/{username}
  allow read: if true;              # world-readable
  allow write: if false;             # client writes forbidden

match /usernames/{username}
  allow read: if true;               # world-readable for signup validation
  allow write: if false;             # only Cloud Function writes

match /invite_codes/{code}
  allow get: if true;                # anonymous read-by-id for signup validation
  allow list: if isAdmin();          # can't list all codes
  allow write: if isAdmin();

match /admins/{uid}
  allow read: if request.auth.uid == uid || isAdmin();
  allow write: if isAdmin();
```

The frontend trusts these rules. No client-side auth checks needed — Firestore denies unauthorized reads/writes at the document layer.

### Admin REST Endpoints (Firebase Callable Functions or Cloud Run)

Admin-only operations (invite creation, revocation, MCP token rotation) are behind a REST API:

```
POST /admin/invites
GET /admin/invites
POST /admin/invites/{code}/revoke
POST /admin/users/{uid}/mcp_token/rotate
```

**Auth**: Firebase ID token in `Authorization: Bearer {idToken}` header. Server verifies both the token signature and `/admins/{uid}` membership.

---

## 6. Data Access Patterns

### Firestore Client SDK (Read-Only for Most Views)

All authenticated views read from Firestore using the client SDK:

```typescript
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';

// Example: fetch today's session
async function fetchTodaysSession(db, uid, today) {
  const sessionsRef = collection(db, 'users', uid, 'sessions');
  const q = query(
    sessionsRef,
    where('date', '==', today),
    limit(1)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs[0]?.data() ?? null;
}
```

**Caching**: Use SvelteKit's built-in caching or a simple in-memory store (Svelte stores). At <1000 docs, no pagination library needed — fetch all at once for simplicity.

### Public Profile Reads (SSR Server-Side)

For `/profile/[username]` and `/community`, read from Firestore **server-side** in SvelteKit `load` functions:

```typescript
// src/routes/profile/[username]/+page.server.ts
import { db } from '$lib/firebase/admin';  // Admin SDK on server
import { doc, getDoc } from 'firebase/admin/firestore';

export async function load({ params }) {
  const { username } = params;
  
  // Resolve uid from username
  const usernameDoc = await getDoc(doc(db, 'usernames', username));
  if (!usernameDoc.exists()) return error(404, 'User not found');
  
  // Fetch public profile
  const publicProfile = await getDoc(doc(db, 'public_profiles', username));
  if (!publicProfile.exists()) return { publicProfile: null };
  
  return { publicProfile: publicProfile.data() };
}
```

Server-side reads use the **Firebase Admin SDK** (service account credentials), not the client SDK. This allows server code to read without exposing private `/users/{uid}` data.

### Upload Endpoints (HTTP + Auth)

FIT file upload and invite creation go through REST endpoints:

```typescript
// src/lib/api/upload.ts
export async function uploadFITFile(file: File, vendor: string, idToken: string) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('vendor', vendor);
  
  const response = await fetch('/biometrics/upload', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${idToken}` },
    body: formData
  });
  
  if (!response.ok) throw new Error(await response.text());
  return response.json(); // { raw_workout_id, status: 'queued' }
}
```

All uploads are authenticated with the Firebase ID token (retrieved via `auth.currentUser?.getIdToken()`).

---

## 7. UI Component Architecture

### No Component Library Requirement

This is a pre-implementation spec. Frontend agents should use **Svelte components** (not a pre-built component library unless design requires). Build reusable components as needed:

```typescript
// src/lib/components/SessionCard.svelte
<script lang="ts">
  export let session: SessionDocument;
  export let onClick: () => void;
</script>

<div class="card" on:click={onClick}>
  <h3>{session.date.toLocaleDateString()}</h3>
  <p>{session.lifts.length} lifts logged</p>
  {#if session.pain_flag}
    <span class="pain-indicator">💢</span>
  {/if}
</div>

<style>
  .card { cursor: pointer; padding: 1rem; border: 1px solid #ccc; }
  .pain-indicator { font-size: 1.5rem; }
</style>
```

### Chart Components

For `/lifts/[lift_id]` and `/biometrics`, integrate a single chart library (Chart.js or ECharts):

```typescript
// src/lib/components/LiftProgressionChart.svelte
<script lang="ts">
  import { LineChart } from 'chart.js';
  // or import { init } from 'echarts';
  
  export let data: ChartData[];
  let canvas: HTMLCanvasElement;
  
  onMount(() => {
    const ctx = canvas.getContext('2d');
    new LineChart(ctx, { /* config */ });
  });
</script>

<canvas bind:this={canvas}></canvas>
```

**Recommendation**: Use **Chart.js** for simplicity or **ECharts** for advanced interactivity (e.g., timeline scrubbing, multi-series legends). Both are lightweight and don't require a component wrapper library.

### Loading States & Skeletons

Use simple skeleton placeholders while data loads:

```svelte
{#if loading}
  <div class="skeleton">
    <div class="skeleton-line"></div>
    <div class="skeleton-line"></div>
  </div>
{:else}
  <SessionCard {session} />
{/if}

<style>
  .skeleton-line { height: 1rem; background: #e0e0e0; margin: 0.5rem 0; }
</style>
```

No external skeleton library needed — CSS is enough.

---

## 8. Error Handling & Edge Cases

### Network Errors

- Firestore read fails (offline, permissions error) → show "Failed to load data. Please try again."
- Upload fails → show specific error from server (file too large, unsupported vendor, etc.).
- Retry button on error state.

### Auth Edge Cases

- **Auth token expiry**: Firebase SDK handles silent refresh automatically. No manual handling needed.
- **Account without `/users/{uid}`**: Show "Account setup incomplete. Please contact support." on app load. Offer sign-out.
- **Non-admin visiting `/admin`**: Redirect to `/today`.
- **User data stale**: If user edits sharing settings in one tab and views `/profile/[username]` in another, the public profile may lag by ~10 seconds (function propagation). This is acceptable.

### Data Validation

- Username: 3–20 chars, starts with letter, alphanumeric + dash + underscore, lowercase. Real-time validation on `/signup` form.
- File upload: Max 50 MB, .fit files only. Check file extension + size client-side before upload; server re-validates.
- Invite code: 12 alphanumeric chars. Format validation only (server is source of truth).

### Timezone Handling

- "Today" is computed in browser's **local timezone**, not UTC.
  ```typescript
  const today = new Date();
  const date = today.toISOString().split('T')[0];  // YYYY-MM-DD in local tz
  ```
- Session `date` field in Firestore is stored as Timestamp (UTC); convert to local date for comparison.

---

## 9. Build Order & Dependencies

This specification is **Phase 4+ delivery only**. The frontend cannot begin until:

- **Phase 1**: Firestore schema + security rules are deployed. `/users/{uid}`, `/sessions`, `/lifts`, `/sharing` collections exist and rules enforce uid-scoped access.
- **Phase 2**: MCP server is running (for testing, not a frontend dependency).
- **Phase 3**: MCP write tools work (optional for frontend dev; test data can be seeded manually).

### Frontend Build Phases

| Phase | Deliverable | Routes | Dependencies |
|---|---|---|---|
| **4** | Auth + Today + Sessions | `/login`, `/today`, `/sessions`, `/sessions/[day_num]` | Phase 1 complete |
| **5** | Lift drill-down | `/lifts`, `/lifts/[lift_id]` (with chart) | Phase 4 complete |
| **6** | Invite system | `/signup`, `/admin/invites` | Phase 1 + admin REST endpoints |
| **7** | Sharing + public-mirror function | `/settings/sharing`, public-mirror Cloud Function | Phase 6 + mirror function deployed |
| **8** | Public profiles + community | `/profile/[username]`, `/community` (SSR) | Phase 7 complete |
| **9** | Biometrics upload | `/upload` | Phase 1 + upload endpoint |
| **10** | Biometrics dashboard | `/biometrics` (with chart) | Phase 9 complete |

**MVP Milestones**:
- End of Phase 5: Single-user training log (sign in, see own sessions, view lift progression).
- End of Phase 8: Multi-user public profiles and community discovery.
- End of Phase 10: Biometrics integration (full feature set).

---

## 10. Performance & Optimization

### Bundle Size

- SvelteKit: ~50 KB (gzipped, with default SSR).
- Firebase Auth SDK: ~40 KB (gzipped).
- Firestore SDK: ~150 KB (gzipped).
- Chart.js: ~60 KB (gzipped).
- **Total**: ~300 KB (gzipped) for a fully-featured app.

### Caching Strategy

- **Static assets**: SvelteKit automatically serves with long cache headers (1 year).
- **Firestore data**: No client-side cache library needed for <1000 docs. Svelte stores are sufficient.
- **Public profiles** (SSR): Precomputed by server; set Cache-Control: public, max-age=300 (5 min).

### Image Optimization

- Avatars: Not in scope (design doesn't include user avatars).
- Session charts: SVG or Canvas (no raster images).
- No image optimization library needed yet.

---

## 11. Accessibility & Internationalization

### Accessibility (A11Y)

- **Color contrast**: Ensure all text meets WCAG AA (4.5:1 for normal text).
- **Keyboard navigation**: All interactive elements reachable via Tab.
- **Screen readers**: Use semantic HTML (`<button>`, `<form>`, `<main>`). Label charts with alt text or ARIA descriptions.
- **Pain flag indicator**: Use both emoji (💢) and text label ("Pain flagged") for clarity.

### Internationalization (i18n)

**Out of scope for Phase 4–5.** The app is built with Ukrainian (`uk`) and English (`en`) support hardcoded in the `language` field of the user profile. UI text is hard-coded in English for now.

If i18n is needed later, integrate `svelte-i18n` or similar and store translations in JSON files alongside routes.

---

## 12. Testing Strategy

### Unit Tests (Svelte Components)

Use Vitest + `@testing-library/svelte`:

```typescript
// src/lib/components/SessionCard.test.ts
import { render, screen } from '@testing-library/svelte';
import SessionCard from './SessionCard.svelte';

test('renders session date', () => {
  const session = { date: new Date('2024-01-15'), lifts: [] };
  render(SessionCard, { props: { session } });
  expect(screen.getByText(/Jan 15/)).toBeInTheDocument();
});
```

### Integration Tests (Routes)

Use Playwright for end-to-end testing:

```typescript
// tests/auth.spec.ts
import { test, expect } from '@playwright/test';

test('redirects unauthenticated user to /login', async ({ page }) => {
  await page.goto('/today');
  expect(page.url()).toContain('/login');
});
```

### Manual Testing Checklist

- [ ] Sign in with Google → redirected to `/today`
- [ ] Visit `/login` while signed in → redirected to `/today`
- [ ] Sign out → redirected to `/login`
- [ ] Load `/today` with slow network → skeleton displayed
- [ ] Upload FIT file → status polling works
- [ ] Toggle sharing settings → live preview updates
- [ ] Visit public profile URL directly → SSR renders without auth

---

## 13. Security Considerations

### Client-Side Secrets

- **Firebase API Key**: Public (embedded in client-side config). Not a secret.
- **Firebase ID Token**: Short-lived (1 hour), automatically rotated by SDK. Stored in browser memory, not localStorage.
- **No MCP token in web app**: The MCP URL token is **never** used in the web app. Only the MCP Desktop client uses it.

### CORS & HTTPS

- All requests to admin endpoints (invite creation, upload) must use HTTPS.
- Firebase Hosting enforces HTTPS by default.
- Admin endpoints (Cloud Run or Cloud Functions) must have CORS headers for browser requests.

### XSS Prevention

- SvelteKit sanitizes all template interpolations by default.
- Avoid `{@html ...}` except for trusted, server-rendered content.
- Never interpolate user input into HTML attributes without escaping.

### CSRF Protection

- Admin endpoint state-changing operations (`POST /admin/invites`) use Firebase ID token auth (not cookies). No CSRF tokens needed.
- Upload endpoint uses `POST` with Firebase ID token. No form-based CSRF risk.

---

## 14. Known Limitations & Out of Scope

### Phase 4–10 Scope

- **No coach ↔ athlete asymmetric permissions**: Public or private only. No selective sharing with specific friends.
- **No in-app messaging**: No comments, likes, follows, or social feed.
- **No leaderboards**: Could derive from public profiles later, but not built.
- **No native mobile app**: Web app is responsive; native is a separate project.
- **No avatar/image uploads**: Profile card is text only.
- **No i18n**: English UI text. User data (Ukrainian/English lift names) stored in Firestore.
- **No bulk data export**: Not built; can use Firestore console or Cloud Storage exports if needed.

### Deferred to Phase 11+

- Vendor integrations (Suunto/Garmin partner programs) — Phase 11–12.
- Nutrition/supplement tracking — out of scope entirely.
- Coach-mode with athlete management — out of scope.

---

## 15. Recommended Chart Library: LayerChart vs. Chart.js vs. ECharts

### Chart.js
- **Pros**: Lightweight (~60 KB gzipped), simple API, good for line/bar charts.
- **Cons**: Limited interactivity (no timeline scrubbing, basic tooltips).
- **Recommendation for Phase 4–5**: Use Chart.js for basic `/lifts/[lift_id]` progression.

### ECharts
- **Pros**: Rich interactivity, multi-series legends, timeline scrubbing, Zoom/pan support.
- **Cons**: Heavier (~200 KB gzipped), steeper learning curve.
- **Recommendation for Phase 10**: Consider ECharts for `/biometrics` if multi-series trends need heavy user interaction.

### LayerChart (Custom)
- If a custom "LayerChart" library exists in the project, use it.
- Otherwise, stick with Chart.js for simplicity.

**Decision**: Start with **Chart.js** for MVP. If Phase 10 usability testing shows users want to zoom/scrub timelines, migrate to **ECharts**.

---

## 16. TypeScript Type Definitions

Generate or hand-write TypeScript interfaces matching the Firestore schema (from data-models.dbml):

```typescript
// src/lib/types/firestore.ts
export interface User {
  uid: string;
  username: string;
  display_name: string;
  email: string;
  language: 'uk' | 'en';
  watch_vendors: string[];
  bio?: string;
  age_group?: string;
  location_country?: string;
  invited_by?: string;
  pain_flag_hard_block: boolean;
  rule_strictness: 'strict' | 'advisory';
  created_at: Timestamp;
}

export interface Session {
  uid: string;
  day_num: number;
  date: Timestamp;
  warmup?: string;
  wod?: string;
  notes?: string;
  pain_flag: boolean;
  spine_flag: boolean;
  symptom_notes?: string;
  source: 'mcp_chat' | 'migration' | 'manual';
  created_at: Timestamp;
  updated_at: Timestamp;
  lifts?: {
    [lift_id: string]: {
      pain_noted: boolean;
      override: boolean;
      sets: { weight_kg: number; reps: number }[];
    };
  };
}

// ... and so on for Lift, Biometrics, PublicProfile, etc.
```

---

## 17. File Structure & Naming Conventions

```
src/
  app.svelte                    ← Root layout, auth init
  routes/
    +layout.svelte              ← Global nav
    +layout.server.ts           ← Server-only setup
    +page.svelte                ← 404 page
    login/
      +page.svelte
    today/
      +page.svelte
      +page.server.ts           ← Data loading for SSR if needed
    sessions/
      +page.svelte
      [day_num]/
        +page.svelte
    lifts/
      +page.svelte
      [lift_id]/
        +page.svelte
    upload/
      +page.svelte
    settings/
      sharing/
        +page.svelte
    admin/
      invites/
        +page.svelte
    biometrics/
      +page.svelte
    profile/
      [username]/
        +page.svelte
        +page.server.ts         ← SSR: fetch public profile
    community/
      +page.svelte
      +page.server.ts           ← SSR: fetch all public profiles
    signup/
      +page.svelte
  lib/
    auth/
      index.ts                  ← Firebase Auth init
    firestore/
      client.ts                 ← Firestore client init
      admin.ts                  ← Admin SDK init (server-only)
      queries.ts                ← Reusable Firestore queries
    types/
      firestore.ts              ← TypeScript interfaces
    components/
      SessionCard.svelte
      LiftCard.svelte
      LiftProgressionChart.svelte
      BiometricsChart.svelte
      LoadingSkeleton.svelte
      PainFlagIndicator.svelte
    stores/
      auth.ts                   ← Svelte writable for auth user
      user.ts                   ← Svelte writable for user profile
  app.css                       ← Global styles

static/                          ← Static assets (favicon, robots.txt, etc.)
  favicon.png

svelte.config.js
vite.config.ts
tsconfig.json
package.json
```

---

## 18. Environment Configuration

Create `.env.example` and document all environment variables:

```env
# .env.example
VITE_FIREBASE_API_KEY=xxx
VITE_FIREBASE_AUTH_DOMAIN=xxx.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=xxx
VITE_FIREBASE_STORAGE_BUCKET=xxx
VITE_FIREBASE_MESSAGING_SENDER_ID=xxx
VITE_FIREBASE_APP_ID=xxx

# Admin SDK (server-only)
FIREBASE_SERVICE_ACCOUNT_KEY=/path/to/service-account.json
```

Load these in `src/lib/firebase/client.ts` (public) and `src/lib/firebase/admin.ts` (server-only).

---

## 19. Deployment Checklist

Before deploying to Firebase Hosting:

- [ ] `npm run build` succeeds without errors.
- [ ] `npm run preview` loads `/today` (with fake auth).
- [ ] Firestore security rules are deployed and tested.
- [ ] Firebase Auth has Google OAuth configured.
- [ ] Admin REST endpoints (invite, upload) are deployed and responding.
- [ ] Firebase Hosting rewrites configured for SvelteKit SPA.
- [ ] Environment variables (Firebase config) are set in `.env.local` (not committed).
- [ ] Lighthouse audit shows no console errors, scores >80.

### Firebase Hosting Rewrite Rule

Add to `firebase.json`:

```json
{
  "hosting": {
    "public": "build",
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

This ensures all routes are handled by SvelteKit's client-side router for SPA behavior.

---

## 20. Monitoring & Debugging

### Client-Side Logging

Use browser console for debugging; avoid logging PII:

```typescript
if (import.meta.env.DEV) {
  console.log('Fetching session for uid:', uid); // OK
  console.log('User data:', user.email); // BAD: PII
}
```

### Firestore Console

Monitor data:
- Open [Firebase Console](https://console.firebase.google.com/).
- Navigate to Firestore Database.
- Inspect `/users/{uid}`, `/sessions`, `/public_profiles`, etc.

### Error Tracking (Optional)

Integrate Sentry or similar for production error monitoring:

```typescript
import * as Sentry from "@sentry/sveltekit";

Sentry.init({
  dsn: "https://xxx@xxx.ingest.sentry.io/xxx",
  environment: import.meta.env.MODE,
});
```

---

## 21. Future Enhancements

Post-Phase 10, consider:

- [ ] Dark mode toggle.
- [ ] Offline support (Service Worker + IndexedDB cache).
- [ ] Mobile-native wrapper (React Native or Flutter for app store).
- [ ] Coach mode (asymmetric permissions).
- [ ] Social features (comments, peer comparison, leaderboards).
- [ ] Garmin/Suunto direct integrations (read partner APIs, write to `/raw_workouts` + `/biometrics`).
- [ ] Nutrition tracking (separate schema + views).

---

## 22. Summary

This **pre-implementation UI_PROJECT_SPEC.MD** documents the complete frontend architecture for the Training Log system. It is the source of truth for all frontend implementation agents.

**Key takeaways:**

- **Tech**: SvelteKit + TypeScript + Firestore client SDK + Firebase Auth + Chart.js.
- **Routes**: 12 distinct routes (auth-gated and public).
- **Auth**: Firebase Auth with Google OAuth. `onAuthStateChanged` listener on app init.
- **Data**: Firestore client SDK for auth-gated views; server-side reads for public profiles (SSR).
- **Security**: Firestore security rules enforce uid-scoped access. No client-side auth checks needed.
- **Charts**: Chart.js for MVP (Phase 5–10); consider ECharts if interactivity needed.
- **Build order**: Phase 4 (auth + today + sessions) → Phase 5 (lifts + chart) → Phase 6–10 (social, sharing, biometrics).
- **No code yet**: This is pre-implementation. Implementation agents follow this spec to build the frontend.

**Questions or edge cases** not covered here should be escalated to the main CLAUDE.md and architecture_v3.md documents for resolution.

---

**Last Updated:** 2026-04-26  
**Next Review:** After Phase 1 Firestore schema is deployed

# MSW Handlers Reference

Setup, patterns, and examples. Self-contained.

## Setup

```typescript
// src/mocks/browser.ts
import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'
export const worker = setupWorker(...handlers)
```

```typescript
// src/mocks/node.ts
import { setupServer } from 'msw/node'
import { handlers } from './handlers'
export const server = setupServer(...handlers)
```

```typescript
// vitest.setup.ts
import { server } from './src/mocks/node'
import { beforeAll, afterEach, afterAll } from 'vitest'
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

**Entry point**: `if (import.meta.env.DEV && shouldUseMSW) worker.start({ onUnhandledRequest: 'warn' })`

**Install**: `npm install msw --save-dev` then `npx msw init public/ --save`

**Package scripts**: `dev:msw` (VITE_MSW_ENABLED=true vite), `dev` or `dev:api` (without MSW)

## Handler Export

```typescript
// handlers/index.ts
import { healthHandlers } from './health'
import { userHandlers } from './users'
export const handlers = [...healthHandlers, ...userHandlers]
```

## Health Handler

```typescript
// handlers/health.ts
import { http, HttpResponse } from 'msw'
export const healthCheck = http.get('/api/v1/health', () =>
  HttpResponse.json({ status: 'healthy', services: { api: 'healthy' } })
)
export const healthHandlers = [healthCheck]
```

## Health Test

```typescript
// src/mocks/mocks.health.test.ts
import { describe, it, expect } from 'vitest'
describe('MSW health API', () => {
  it('health endpoint returns healthy when MSW initialized', async () => {
    const res = await fetch('http://localhost/api/v1/health')
    const data = await res.json()
    expect(res.status).toBe(200)
    expect(data.status).toBe('healthy')
  })
})
```

## Response Helpers

```typescript
// utils/responses.ts
import { HttpResponse } from 'msw'
export const notFound = (msg: string) => HttpResponse.json({ error: msg }, { status: 404 })
export const badRequest = (msg: string) => HttpResponse.json({ error: msg }, { status: 400 })
export const serverError = (msg: string) => HttpResponse.json({ error: msg }, { status: 500 })
```

## CRUD Patterns

```typescript
// GET list
http.get('/api/users', () => HttpResponse.json(users))

// GET by id
http.get('/api/users/:id', ({ params }) => {
  const user = users.find(u => u.id === params.id)
  return user ? HttpResponse.json(user) : notFound('User not found')
})

// POST create
http.post('/api/users', async ({ request }) => {
  const newUser = { id: crypto.randomUUID(), ...await request.json() }
  users.push(newUser)
  return HttpResponse.json(newUser, { status: 201 })
})

// PATCH update
http.patch('/api/users/:id', async ({ params, request }) => {
  const i = users.findIndex(u => u.id === params.id)
  if (i === -1) return notFound('User not found')
  users[i] = { ...users[i], ...await request.json() }
  return HttpResponse.json(users[i])
})

// DELETE
http.delete('/api/users/:id', ({ params }) => {
  const i = users.findIndex(u => u.id === params.id)
  if (i === -1) return notFound('User not found')
  users.splice(i, 1)
  return new HttpResponse(null, { status: 204 })
})
```

## Fixtures

Realistic data, valid UUIDs, referential integrity. One file per entity in `fixtures/`.

## Delays

```typescript
const delay = (ms: number) => new Promise(r => setTimeout(r, ms))
await delay(100)  // before HttpResponse.json(...)
```

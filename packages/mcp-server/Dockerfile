FROM node:20-alpine AS builder
WORKDIR /app

# Copy manifests for all workspace packages needed by mcp-server
COPY package*.json ./
COPY packages/types/package.json ./packages/types/
COPY packages/protocol/package.json ./packages/protocol/
COPY packages/mcp-server/package.json ./packages/mcp-server/

RUN npm ci \
  --workspace=packages/types \
  --workspace=packages/protocol \
  --workspace=packages/mcp-server

COPY packages/types ./packages/types
COPY packages/protocol ./packages/protocol
COPY packages/mcp-server ./packages/mcp-server

RUN npm run build --workspace=packages/types
RUN npm run build --workspace=@strict-press/protocol
RUN npm run build --workspace=@strict-press/mcp-server

# ── Runtime ────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/types/dist ./packages/types/dist
COPY --from=builder /app/packages/types/package.json ./packages/types/package.json
COPY --from=builder /app/packages/protocol/dist ./packages/protocol/dist
COPY --from=builder /app/packages/protocol/package.json ./packages/protocol/package.json
COPY --from=builder /app/packages/mcp-server/dist ./packages/mcp-server/dist
COPY --from=builder /app/packages/mcp-server/package.json ./packages/mcp-server/package.json

ENV PORT=8080
EXPOSE 8080
CMD ["node", "packages/mcp-server/dist/index.js"]

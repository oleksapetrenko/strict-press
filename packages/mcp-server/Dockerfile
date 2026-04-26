FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY packages/types/package.json ./packages/types/
COPY packages/mcp-server/package.json ./packages/mcp-server/
RUN npm ci --workspace=packages/types --workspace=packages/mcp-server
COPY packages/types ./packages/types
COPY packages/mcp-server ./packages/mcp-server
RUN npm run build --workspace=packages/types
RUN npm run build --workspace=@training-log/mcp-server

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/types/dist ./packages/types/dist
COPY --from=builder /app/packages/types/package.json ./packages/types/package.json
COPY --from=builder /app/packages/mcp-server/dist ./packages/mcp-server/dist
COPY --from=builder /app/packages/mcp-server/package.json ./packages/mcp-server/package.json
ENV PORT=8080
EXPOSE 8080
CMD ["node", "packages/mcp-server/dist/index.js"]

# Pinned to a patched release (Node.js security release of 2026-10-21)
FROM node:24.22.1-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:24.22.1-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5173

COPY package.json package-lock.json ./
# Production deps need no install scripts; skipping them limits supply-chain risk
RUN npm ci --omit=dev --ignore-scripts

COPY server.js ./
COPY --from=builder /app/dist ./dist

EXPOSE 5173

USER node
CMD ["node", "server"]

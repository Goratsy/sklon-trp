# syntax=docker/dockerfile:1.7

ARG NODE_VERSION=22.14.0

### ---------- deps ----------
FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /repo

RUN apk add --no-cache libc6-compat

# workspace root
COPY package.json package-lock.json ./

# workspace package.json
COPY sklon-user-app/package.json ./sklon-user-app/package.json

RUN --mount=type=cache,target=/root/.npm \
    npm ci --fetch-retries=5 --fetch-retry-mintimeout=10000 --fetch-retry-maxtimeout=60000

### ---------- lint ----------
FROM deps AS lint
COPY . .
RUN npm run lint

### ---------- builder ----------
FROM node:${NODE_VERSION}-alpine AS builder
WORKDIR /repo

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ARG NEXT_PUBLIC_METRICA_TEST_COUNTER_ID
ENV NEXT_PUBLIC_METRICA_TEST_COUNTER_ID=${NEXT_PUBLIC_METRICA_TEST_COUNTER_ID}
ARG NEXT_PUBLIC_METRICA_TEST_ORIGIN
ENV NEXT_PUBLIC_METRICA_TEST_ORIGIN=${NEXT_PUBLIC_METRICA_TEST_ORIGIN}

COPY --from=deps /repo/node_modules ./node_modules
COPY . .

WORKDIR /repo/sklon-user-app
RUN npm run build

### ---------- runner ----------
FROM node:${NODE_VERSION}-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000

COPY --from=builder /repo/sklon-user-app/.next ./.next
COPY --from=builder /repo/sklon-user-app/public ./public
COPY --from=builder /repo/sklon-user-app/package.json ./package.json
COPY --from=builder /repo/node_modules ./node_modules

EXPOSE 3000
CMD ["npm", "run", "start"]

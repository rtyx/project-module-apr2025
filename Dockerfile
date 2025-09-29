# syntax=docker/dockerfile:1

# Base image
FROM node:22-bookworm-slim AS base
ENV NODE_ENV=production
WORKDIR /app

# Install minimal OS deps (ca certs, curl)
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/*

# Dependencies layer
FROM base AS deps
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Build layer
FROM base AS builder
RUN corepack enable
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Provide safe defaults so Next.js can import server modules during build
# without throwing due to missing env. These are only for the build stage.
ENV MONGODB_URI="mongodb://admin:password123@localhost:27017/gazing_head?authSource=admin"
ENV MONGODB_DB_NAME="gazing_head"
ENV ES_URL="http://localhost:9200"
RUN pnpm build

# Runtime layer
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root user
RUN useradd -m nextjs

# Create .next directory and set proper permissions
RUN mkdir -p /app/.next/cache && chown -R nextjs:nextjs /app/.next

# Copy standalone output and static assets
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000
USER nextjs

CMD ["node", "server.js"]



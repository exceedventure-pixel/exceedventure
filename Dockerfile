# ─── Base ─────────────────────────────────────────────────────────────────────
FROM node:24-bookworm-slim AS base
WORKDIR /app

# ─── Dependencies ─────────────────────────────────────────────────────────────
FROM base AS deps
RUN corepack enable pnpm
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts

# ─── Builder ──────────────────────────────────────────────────────────────────
FROM base AS builder
RUN corepack enable pnpm
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# The build never needs the database.
# NEXT_PUBLIC_* values are inlined into the client bundle by `next build`, so
# this CANNOT be corrected at runtime — setting it in Dokploy afterwards has no
# effect on what was already compiled in. It must be passed at build time:
#   --build-arg NEXT_PUBLIC_SERVER_URL=https://exceedventure.com
# Leaving it at the default publishes localhost URLs in the sitemap, canonical
# tags and OG images.
ARG NEXT_PUBLIC_SERVER_URL=http://localhost:3000
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL
ENV NEXT_TELEMETRY_DISABLED=1
ENV BUILD_STANDALONE=1

RUN pnpm build

# ─── Runner ───────────────────────────────────────────────────────────────────
# Only the built server, the packages it uses, and the migrations.
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs \
  && chown nextjs:nodejs /app

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --chown=nextjs:nodejs public ./public
COPY --chown=nextjs:nodejs db ./db

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Brings the database up to date, then starts the site. If the database cannot
# be reached or does not match, this stops here with the reason in the log.
CMD ["sh", "-c", "node db/migrate.mjs && exec node server.js"]

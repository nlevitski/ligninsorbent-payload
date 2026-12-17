FROM oven/bun:1.4.5 AS bun
FROM node:24-bookworm-slim AS build
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run test
ARG CONTENT_REV
ARG GA_ID
ARG GTM_ID
ARG YM_ID
ARG ANALYTICS_PREVIEW
RUN --mount=type=bind,from=snapshot,target=/snapshot --mount=type=tmpfs,target=/app/data \
    test -n "$CONTENT_REV" && cp /snapshot/snapshot.db data/payload.db && \
    PAYLOAD_SECRET="$(node -p "crypto.randomUUID()")" bun run build && rm -rf .next/cache

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build /app /app
RUN chown -R node:node .next
USER node
CMD ["node","node_modules/next/dist/bin/next","start","-p","3000"]

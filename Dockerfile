# syntax=docker/dockerfile:1
ARG NODE_VERSION=24-alpine@sha256:44fce696f38ba8c987c4db89954051000bbd05ffd8d8659ba15ed4a8602e937f
FROM node:${NODE_VERSION} AS base
RUN apk upgrade --no-cache
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_API_BASE_URL
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_SITE_ENV=production
ENV NEXT_PUBLIC_API_BASE_URL=${NEXT_PUBLIC_API_BASE_URL}
ENV NEXT_PUBLIC_BASE_URL=${NEXT_PUBLIC_BASE_URL}
ENV NEXT_PUBLIC_SITE_ENV=${NEXT_PUBLIC_SITE_ENV}
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
ARG APP_PORT=3000
ENV PORT=${APP_PORT}
ENV HOSTNAME=0.0.0.0
ARG APP_REVISION=unknown
ENV APP_REVISION=${APP_REVISION}
RUN addgroup -S app && adduser -S app -G app \
 && mkdir -p /app/.next/cache \
 && chown -R app:app /app \
 && rm -rf /usr/local/lib/node_modules/npm /opt/yarn-* \
 && rm -f /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/yarn /usr/local/bin/yarnpkg
COPY --chown=app:app --from=builder /app/.next/standalone ./
COPY --chown=app:app --from=builder /app/.next/static ./.next/static
COPY --chown=app:app --from=builder /app/public ./public
USER app
EXPOSE ${APP_PORT}
CMD ["node", "server.js"]

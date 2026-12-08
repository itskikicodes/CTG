# Multi-target image for the monorepo: `--target api` or `--target web`.
FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS build
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY api/package.json api/
COPY web/package.json web/
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm -r build

FROM build AS api
ENV NODE_ENV=production
WORKDIR /app/api
EXPOSE 3001
# Apply pending migrations, then start the API.
CMD ["sh", "-c", "node_modules/.bin/typeorm migration:run -d dist/database/data-source.js && exec node dist/main"]

FROM build AS web
ENV NODE_ENV=production
WORKDIR /app/web
EXPOSE 3000
CMD ["node_modules/.bin/next", "start", "--port", "3000"]

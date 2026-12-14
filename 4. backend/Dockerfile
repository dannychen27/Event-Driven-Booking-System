FROM node:24-bookworm-slim AS build

WORKDIR /app/4. backend

COPY ["4. backend/package.json", "4. backend/package-lock.json", "./"]

RUN npm ci

COPY ["4. backend/", "./"]
COPY ["5. shared/", "/app/5. shared/"]

RUN npm run build


FROM node:24-bookworm-slim AS production-dependencies

ENV NODE_ENV=production

WORKDIR /app/4. backend

COPY ["4. backend/package.json", "4. backend/package-lock.json", "./"]

RUN npm ci --omit=dev && npm cache clean --force


FROM node:24-bookworm-slim AS runtime

ENV NODE_ENV=production

WORKDIR /app/4. backend

COPY --from=production-dependencies --chown=node:node ["/app/4. backend/node_modules", "./node_modules"]
COPY --from=build --chown=node:node ["/app/4. backend/dist", "./dist"]
COPY --from=build --chown=node:node ["/app/4. backend/package.json", "./package.json"]

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
	CMD node -e "fetch('http://127.0.0.1:3000/health').then((response) => process.exit(response.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["npm", "run", "start:prod"]

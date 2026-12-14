FROM node:24-bookworm-slim AS build

WORKDIR /app/3. frontend

COPY ["3. frontend/package.json", "3. frontend/package-lock.json", "./"]

RUN npm ci

COPY ["3. frontend/", "./"]

ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

RUN npm run build


FROM nginx:stable-alpine AS runtime

COPY --from=build ["/app/3. frontend/dist", "/usr/share/nginx/html"]
COPY ["3. frontend/docker/nginx.conf", "/etc/nginx/conf.d/default.conf"]

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
	CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1

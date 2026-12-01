# 1) Statik çıktı (Astro)
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Cloudflare Web Analytics token'ı (Coolify'da Build Variable). Boşsa betik basılmaz.
ARG PUBLIC_CF_BEACON_TOKEN=""
ENV PUBLIC_CF_BEACON_TOKEN=$PUBLIC_CF_BEACON_TOKEN
RUN npm run build && node scripts/nginx-harita.mjs > /app/00-harita.conf

# 2) Sunucu (nginx)
FROM nginx:1.27-alpine
COPY --from=build /app/00-harita.conf /etc/nginx/conf.d/00-harita.conf
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1

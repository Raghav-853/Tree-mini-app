# syntax=docker/dockerfile:1

# ---- Build stage: build static assets
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

# Copy rest of the app
COPY . .

# Forward Vite env var into build
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# Vite respects VITE_* env at build time via --mode or .env files if needed
# For runtime-configurable API URL, prefer using env-injected config (see tips below)
RUN npm run build

# ---- Runtime stage: serve static assets via Nginx
FROM nginx:alpine AS runtime

# Copy built assets
COPY --from=build /app/dist /usr/share/nginx/html

# Optional: custom nginx config can be added if SPA rewrite is needed
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
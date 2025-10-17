# syntax=docker/dockerfile:1

# ---- Build stage: install deps and compile TypeScript
FROM node:20-alpine AS build
WORKDIR /app

# Install dependencies using a clean layer
COPY package*.json ./
RUN npm ci

# Copy TypeScript config and source
COPY tsconfig.json ./
COPY src ./src

# Build to dist/
RUN npm run build

# ---- Runtime stage: small final image
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Copy only runtime essentials
COPY package*.json ./
RUN npm ci --omit=dev

# Copy built JS and any runtime configs
COPY --from=build /app/dist ./dist

# Pass env at runtime (Compose or env files)
# MONGODB_URI, JWT_SECRET, CORS_ORIGIN expected at runtime

EXPOSE 8080
CMD ["node", "dist/index.js"]
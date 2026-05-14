# Multi-stage Dockerfile for Videochat Platform

# Stage 1: Build Frontend
FROM node:20-slim AS frontend-builder
WORKDIR /app/frontend
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Build Backend
FROM node:20-slim AS backend-builder
WORKDIR /app/backend
COPY server/package*.json ./
RUN npm install
COPY server/ ./
RUN npx prisma generate
RUN npm run build

# Stage 3: Production Environment
FROM node:20-slim
WORKDIR /app

# Install openssl for Prisma
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

# Copy backend
COPY --from=backend-builder /app/backend/dist ./server/dist
COPY --from=backend-builder /app/backend/package*.json ./server/
COPY --from=backend-builder /app/backend/prisma ./server/prisma
COPY --from=backend-builder /app/backend/node_modules ./server/node_modules

# Copy frontend build (to be served by backend or Nginx, but here we serve via backend static)
COPY --from=frontend-builder /app/frontend/dist ./public

EXPOSE 3001

WORKDIR /app/server
CMD ["npm", "start"]

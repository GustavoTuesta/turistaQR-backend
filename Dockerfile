# ==========================================
# Stage 1: Build Dependencies
# ==========================================
FROM node:22-alpine AS builder

RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

# Install build dependencies
COPY package*.json ./
RUN npm ci

# Copy Prisma schema and generate client
COPY prisma ./prisma
RUN npx prisma generate

# Copy source code and configuration
COPY tsconfig.json ./
COPY src ./src

# Compile TypeScript
RUN npm run build

# ==========================================
# Stage 2: Production Execution (Runner)
# ==========================================
FROM node:22-alpine AS runner

RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

# Create uploads directory with node ownership for local media storage
RUN mkdir -p /app/uploads && chown -R node:node /app/uploads

# Mitigation for Container Escape threat: enforce unprivileged user
USER node

# Copy compiled artifacts, source (for seeds/tools), node_modules, and Prisma schemas
COPY --chown=node:node --from=builder /app/package.json ./package.json
COPY --chown=node:node --from=builder /app/node_modules ./node_modules
COPY --chown=node:node --from=builder /app/dist ./dist
COPY --chown=node:node --from=builder /app/src ./src
COPY --chown=node:node --from=builder /app/prisma ./prisma

EXPOSE 4000

CMD ["node", "dist/server.js"]

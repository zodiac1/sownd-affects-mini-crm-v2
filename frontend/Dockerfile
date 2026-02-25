

# Production Dockerfile for Next.js app
FROM node:20-alpine AS builder

WORKDIR /app

# Copy shared dtos folder
COPY dtos /dtos

# Copy frontend files
COPY frontend/package*.json ./
COPY frontend/ .

ARG NEXT_PUBLIC_BACKEND_URL=http://localhost:3001

RUN npm install 
RUN npm run build

# Production image
FROM node:20-alpine AS production

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/next.config.ts ./next.config.ts

EXPOSE 3000

ENV NODE_ENV=production
ENV NEXT_DISABLE_TURBOPACK=1

CMD ["npm", "run", "start"]

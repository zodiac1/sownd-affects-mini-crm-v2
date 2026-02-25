


# Production Dockerfile for backend Node.js app
FROM node:20-alpine AS builder

WORKDIR /backend

COPY ./backend/package.json ./backend/package-lock.json ./
RUN apk add --no-cache python3 make g++
RUN npm install && npm install cors && npm fund && npm audit || true

COPY ./backend ./
COPY ../dtos ../dtos

# If you have a build step (e.g., TypeScript), uncomment:
RUN npm run build

EXPOSE 3001
VOLUME ["/backend/data"]

ENV NODE_ENV=production

CMD ["npm", "run", "start"]

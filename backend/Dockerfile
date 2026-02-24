
# Dockerfile for backend Node.js app
FROM node:20-alpine

WORKDIR /

COPY ./dtos ./dtos/

WORKDIR /backend

COPY ./backend/package.json ./backend/package-lock.json ./
RUN apk add --no-cache python3 make g++
RUN npm install && npm fund && npm audit || true

COPY ./backend ./

RUN npm run build

EXPOSE 3001

# Ensure persistent SQLite data directory
VOLUME ["/backend/data"]

CMD ["node", "dist/backend/src/index.js"]

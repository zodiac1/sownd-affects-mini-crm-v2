

# Dev Dockerfile for backend Node.js app with hot reload
FROM node:20-alpine

WORKDIR /backend

COPY ./backend/package.json ./backend/package-lock.json ./
RUN apk add --no-cache python3 make g++
RUN npm install && npm install cors && npm fund && npm audit || true

COPY ./backend ./

EXPOSE 3001
VOLUME ["/backend/data"]

CMD ["npm", "run", "dev"]

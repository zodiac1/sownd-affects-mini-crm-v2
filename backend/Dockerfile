
# Dockerfile for backend Node.js app
FROM node:20-alpine

WORKDIR /app

COPY ./dtos ./dtos/

WORKDIR /app/backend

COPY ./backend/package.json ./backend/package-lock.json ./
RUN npm install

COPY ./backend ./

EXPOSE 3001

# Ensure persistent SQLite data directory
VOLUME ["/app/data"]

RUN npm run build

CMD ["node", "dist/index.js"]

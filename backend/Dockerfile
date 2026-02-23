# Dockerfile for backend Node.js app
FROM node:18-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install --production

COPY . ./

EXPOSE 3001
RUN apk add --no-cache sqlite sqlite-dev

# Ensure persistent SQLite data directory
VOLUME ["/app/data"]

# Build TypeScript
RUN npm install --omit=dev && npm run build

CMD ["node", "dist/index.js"]

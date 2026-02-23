# Dockerfile for backend Node.js app
FROM node:18-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install --production

COPY . ./

EXPOSE 3000
RUN apk add --no-cache sqlite sqlite-dev

# Ensure persistent SQLite data directory
VOLUME ["/app/data"]

CMD ["node", "src/index.js"]

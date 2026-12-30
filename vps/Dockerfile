# syntax=docker/dockerfile:1
# Runtime image holds only what server.js needs: server.js, engine.js, ws, and public/.
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:22-alpine
# Alpine fixes newer than the base image; npm goes because node runs the app directly and npm only adds its own CVEs
RUN apk upgrade --no-cache && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY package.json server.js engine.js ./
COPY public ./public
EXPOSE 4042
CMD ["node", "server.js"]

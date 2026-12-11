# syntax=docker/dockerfile:1
# Runtime image holds only what server.js needs: server.js, ws, and public/.
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY package.json server.js ./
COPY public ./public
EXPOSE 4042
CMD ["node", "server.js"]

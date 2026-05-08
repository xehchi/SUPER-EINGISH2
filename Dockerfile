FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json bun.lockb* ./
RUN npm install --legacy-peer-deps
COPY . .
RUN npm run build

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm install --omit=dev --legacy-peer-deps express cors helmet
COPY --from=build /app/dist ./dist
COPY server ./server
ENV PORT=8080
ENV DATA_DIR=/app/data
EXPOSE 8080
VOLUME ["/app/data"]
CMD ["node", "server/index.js"]

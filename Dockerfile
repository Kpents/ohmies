FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev && mkdir -p /app/data && chown -R node:node /app/data
USER node
ENV PORT=4173
ENV DATA_DIRECTORY=/app/data
EXPOSE 4173
CMD ["node", "server.mjs"]

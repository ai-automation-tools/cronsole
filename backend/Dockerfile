FROM node:22-alpine3.23 AS base
WORKDIR /app

# postinstall runs `prisma generate`, so the schema and config must be here first.
COPY package*.json prisma.config.ts ./
COPY prisma ./prisma

# For contributors (docker-compose.dev.yml): runs the source mounted over /app.
FROM base AS dev
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]

# Default: the built app, as a non-root user.
# ponytail: dev dependencies stay in (prisma migrates at start, tsx runs rotate-key);
# split them out only if image size starts to matter.
FROM base
RUN npm ci
COPY . .
RUN npm run build && mkdir -p data && chown node:node data
# Generated secrets go to the volume on /app/data; the code itself is read-only to `node`.
ENV CRONSOLE_ENV_FILE=/app/data/.env
USER node
EXPOSE 3000
CMD ["npm", "start"]

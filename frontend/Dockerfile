FROM node:22-alpine3.23 AS base
WORKDIR /app
COPY package*.json ./

# For contributors (docker-compose.dev.yml): the Vite dev server over mounted source.
FROM base AS dev
RUN npm install
COPY . .
EXPOSE 7373
CMD ["npm", "run", "dev", "--", "--host"]

# Default: the built bundle served by `vite preview`, as a non-root user.
FROM base
RUN npm ci
COPY . .
# The build's secret scan imports a file from the repo's scripts/ folder
# (the `scripts` build context in docker-compose.yml).
COPY --from=scripts secret-patterns.mjs /scripts/
# VITE_* values are baked into the bundle and are public.
ARG VITE_API_URL=http://localhost:3000
ARG VITE_FRAME_ANCESTORS=
ENV VITE_API_URL=$VITE_API_URL VITE_FRAME_ANCESTORS=$VITE_FRAME_ANCESTORS
RUN npm run build
USER node
EXPOSE 7373
# `runner` loads vite.config.ts without writing a temp file into node_modules.
CMD ["npm", "run", "preview", "--", "--host", "--configLoader", "runner"]

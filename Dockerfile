# Development image shared by the backend and frontend services.
# The source is bind-mounted by docker compose; only node_modules live in the image.
FROM node:26.13.1-alpine
WORKDIR /app
RUN chown node:node /app
# Non-root (uid 1000), so files created in the mounted repo (migrations, dev-dist) stay editable.
USER node
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node packages/shared/package.json packages/shared/
COPY --chown=node:node backend/package.json backend/
COPY --chown=node:node frontend/package.json frontend/
RUN npm ci
COPY --chown=node:node . .

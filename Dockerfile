# ── Stage 1: install production dependencies ──────────────────────────────────
FROM node:20-alpine AS deps

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

# ── Stage 2: final image ───────────────────────────────────────────────────────
FROM node:20-alpine

WORKDIR /app

# Copy installed node_modules from deps stage
COPY --from=deps --chown=node:node /app/node_modules ./node_modules

# Copy application source
COPY --chown=node:node src/ ./src/
COPY --chown=node:node package.json ./

# Copy the self-signed certificate (key + cert combined)
# Generate it beforehand with: openssl req -x509 -newkey rsa:4096 -days 365 -nodes \
#   -keyout key.pem -out cert.pem -subj "/CN=localhost" && cat key.pem cert.pem > server.pem
COPY --chown=node:node server.pem ./

# /app is root-owned by WORKDIR; node user needs write access to create contacts.db at runtime
RUN chown node:node /app

# node:alpine ships with a built-in 'node' user (uid 1000) — drop root before starting
USER node

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q --no-check-certificate -O /dev/null https://localhost:3000/health || exit 1

EXPOSE 3000

CMD ["node", "src/server.js"]

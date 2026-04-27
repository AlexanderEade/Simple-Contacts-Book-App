# ── Stage 1: install production dependencies ──────────────────────────────────
FROM node:20-alpine AS deps

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

# ── Stage 2: final image ───────────────────────────────────────────────────────
FROM node:20-alpine

WORKDIR /app

# Copy installed node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy application source
COPY src/ ./src/
COPY package.json ./

# Copy the self-signed certificate (key + cert combined)
# Generate it beforehand with: openssl req -x509 -newkey rsa:4096 -days 365 -nodes \
#   -keyout key.pem -out cert.pem -subj "/CN=localhost" && cat key.pem cert.pem > server.pem
COPY server.pem ./

EXPOSE 3000

CMD ["node", "src/server.js"]

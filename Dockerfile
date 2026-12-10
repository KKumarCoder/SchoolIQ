# syntax=docker/dockerfile:1.7

# ==============================================================================
# SchoolIQ Lightweight Unified Backend + Python OMR Worker Image (Railway)
# Base: Debian Bookworm Slim (~node:22 + python3 + opencv-python-headless)
# ==============================================================================

FROM node:22-bookworm-slim AS backend-prod-deps
WORKDIR /app/schooliq-backend
COPY schooliq-backend/package*.json ./
RUN npm ci --omit=dev --ignore-scripts \
 && npm cache clean --force

FROM node:22-bookworm-slim AS backend-builder
WORKDIR /app/schooliq-backend
COPY schooliq-backend/package*.json ./
COPY schooliq-backend/prisma ./prisma/
RUN npm ci
COPY schooliq-backend/ ./
RUN npm run build

FROM node:22-bookworm-slim AS python-builder
WORKDIR /app/schooliq-omr-worker
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      python3 \
      python3-venv \
      python3-pip \
 && rm -rf /var/lib/apt/lists/* \
 && python3 -m venv /app/schooliq-omr-worker/.venv
COPY schooliq-omr-worker/requirements.txt ./requirements.txt
RUN /app/schooliq-omr-worker/.venv/bin/pip install --no-cache-dir -r requirements.txt \
 && find /app/schooliq-omr-worker/.venv -type d -name "__pycache__" -prune -exec rm -rf {} + \
 && find /app/schooliq-omr-worker/.venv -type d -name "tests" -prune -exec rm -rf {} +

FROM node:22-bookworm-slim AS runner
ARG INSTALL_CHROMIUM=false

WORKDIR /app/schooliq-backend

# Install only minimal Python3 stdlib runtime + OpenMP/GLib libs (no pip, no build tools)
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      python3 \
      libglib2.0-0 \
      libgomp1 \
      ca-certificates \
 && if [ "$INSTALL_CHROMIUM" = "true" ]; then \
      apt-get install -y --no-install-recommends chromium; \
    fi \
 && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production
ENV PORT=4000
ENV OMR_PYTHON_PATH=/app/schooliq-omr-worker/.venv/bin/python
ENV OMR_WORKER_SCRIPT=/app/schooliq-omr-worker/worker_main.py
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# NestJS production artifacts + pruned prod node_modules + Prisma Linux engine
COPY --from=backend-prod-deps /app/schooliq-backend/node_modules ./node_modules
COPY --from=backend-builder /app/schooliq-backend/node_modules/.prisma ./node_modules/.prisma
COPY --from=backend-builder /app/schooliq-backend/package*.json ./
COPY --from=backend-builder /app/schooliq-backend/prisma ./prisma/
COPY --from=backend-builder /app/schooliq-backend/dist ./dist

# Isolated minimal Python OpenCV OMR worker runtime
COPY --from=python-builder /app/schooliq-omr-worker/.venv /app/schooliq-omr-worker/.venv
COPY schooliq-omr-worker/worker_main.py /app/schooliq-omr-worker/worker_main.py
COPY schooliq-omr-worker/omr_worker /app/schooliq-omr-worker/omr_worker

RUN mkdir -p /app/schooliq-backend/storage/omr-scans

EXPOSE 4000

CMD ["node", "dist/main"]


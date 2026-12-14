FROM node:20-bookworm-slim

# System dependencies: Python 3, OpenCV runtime libs, ZBar (QR/barcode), Chromium (PDF), OpenSSL (Prisma)
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    python3-venv \
    libzbar0 \
    libgl1 \
    libglib2.0-0 \
    chromium \
    openssl \
    ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Python virtual environment for OMR scanning
RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
RUN pip install --no-cache-dir \
    opencv-python-headless \
    pymupdf \
    numpy \
    pyzbar \
    zxing-cpp \
    pillow

# Chromium path for PDF generation
ENV CHROME_PATH=/usr/bin/chromium
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true

WORKDIR /app

# Install Node.js dependencies and generate Prisma client
COPY package*.json ./
COPY prisma ./prisma
RUN npm install

# Copy source and build NestJS app
COPY . .
RUN npm run build

ENV NODE_ENV=production
EXPOSE 4000

CMD ["npm", "run", "start:prod"]

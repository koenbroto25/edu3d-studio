# Playwright image is pinned to the same version used by package.json/package-lock.json.
# This supplies Chromium and its Linux browser dependencies for real Three.js frame capture.
FROM mcr.microsoft.com/playwright:v1.66.0-noble

USER root
RUN apt-get update \
  && apt-get install -y --no-install-recommends blender ffmpeg fonts-dejavu-core xvfb libgl1-mesa-dri \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev \
  && npm cache clean --force \
  && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

COPY worker ./worker

ENV NODE_ENV=production
ENV FFMPEG_PATH=/usr/bin/ffmpeg
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
ENV EDU3D_MP4_WORKER_DISABLED=false

# The official Playwright image provides the unprivileged pwuser and browser cache.
USER pwuser
CMD ["node", "worker/mp4-worker.mjs"]

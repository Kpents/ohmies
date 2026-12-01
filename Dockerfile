FROM node:24-bookworm-slim AS frontend
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci
COPY scripts ./scripts
COPY src ./src
COPY public ./public
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend_py ./backend_py
COPY --from=frontend /build/backend_py/content.json ./backend_py/content.json
COPY --from=frontend /build/dist ./dist
RUN useradd --create-home ohmies && mkdir -p /app/data && chown ohmies:ohmies /app/data
USER ohmies
ENV PORT=4173 DATA_DIRECTORY=/app/data PYTHONUNBUFFERED=1
EXPOSE 4173
CMD ["python", "-m", "backend_py"]

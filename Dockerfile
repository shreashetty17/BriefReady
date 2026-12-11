FROM node:24-slim AS frontend-build
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt && useradd --system briefready
COPY backend/app ./backend/app
COPY backend/render_app.py ./backend/render_app.py
COPY --from=frontend-build /src/frontend/dist ./frontend/dist
USER briefready
WORKDIR /app/backend
CMD ["sh", "-c", "exec uvicorn render_app:app --host 0.0.0.0 --port ${PORT:-10000} --no-access-log"]

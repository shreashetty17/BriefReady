"""Serve the archived Vite frontend and FastAPI API from one Render service."""
from pathlib import Path

from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.main import app

FRONTEND = Path(__file__).resolve().parents[1] / "frontend" / "dist"
app.mount("/assets", StaticFiles(directory=FRONTEND / "assets"), name="assets")


@app.get("/", include_in_schema=False)
@app.get("/how-it-works", include_in_schema=False)
@app.get("/login", include_in_schema=False)
@app.get("/signup", include_in_schema=False)
@app.get("/auth", include_in_schema=False)
@app.get("/dashboard", include_in_schema=False)
@app.get("/favorites", include_in_schema=False)
@app.get("/review", include_in_schema=False)
@app.get("/workspace", include_in_schema=False)
@app.get("/brief", include_in_schema=False)
@app.get("/demo", include_in_schema=False)
@app.get("/request", include_in_schema=False)
@app.get("/clarity", include_in_schema=False)
@app.get("/scopeiq", include_in_schema=False)
def serve_frontend() -> FileResponse:
    return FileResponse(FRONTEND / "index.html", headers={"Cache-Control": "no-cache"})

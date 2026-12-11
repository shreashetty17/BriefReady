# BriefReady

**Project brief review for freelancers and small teams** — *See the consequences of a decision before committing to it.*

Submitted by **Neural Ninjas** (Shrea Shetty, Yugandhara Pawar, Shubham Surve, Gagan Panwar — Fr. Conceicao Rodrigues Institute of Technology, Vashi).

## Core Capabilities

1. **EvidenceLock**: Extracts deliverables, constraints, and timelines from a pasted client request and checks every quote against the original text. Flags vague terms (`"modern"`, `"fast"`, `"ASAP"`), preserves negative constraints (`"no online payments"`), flags contradictions (`"three pages and five pages"`), and downgrades unsupported AI quotes for human review.
2. **ScopeIQ**: Side-by-side what-if scope preview backed by a JSON decision dependency graph (`backend/app/data/decision_graph.json`). Evaluates options on a temporary deep copy so previews never alter the confirmed brief.
3. **ClarityLoop**: Records actual client answers, updates affected checklist items with `client_clarification` provenance, skips irrelevant follow-up questions, adds checkable acceptance criteria, and supports full undo via ephemeral session snapshots.

## Technology Stack

- **Frontend**: React, Vite, Tailwind CSS (`frontend/`)
- **Backend**: Python, FastAPI, Pydantic (`backend/`)
- **AI & Rules**: Gemini API (server-side `GEMINI_API_KEY`, optional) + Python rule engine & JSON decision graph
- **Storage**: Ephemeral in-memory session state (no permanent database or raw-message logs by default)
- **Deployment**: Render serves the frontend and FastAPI together at one HTTPS address.

## Local Setup

### 1. Backend (FastAPI)

```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

Run reliability tests:

```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```

### 2. Frontend (React + Vite + Tailwind)

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.


## Public deployment

Create a Render Blueprint from this GitHub repository and select the `main` branch. The Docker service builds the frontend and serves it alongside the FastAPI endpoints. Share the HTTPS URL Render assigns to the service.

The default configuration runs the rule engine without an API key. Set `GEMINI_API_KEY` in the Render service only if you want Gemini extraction. This version uses demo sign-in and temporary review sessions.

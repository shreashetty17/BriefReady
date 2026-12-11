# BriefReady

**Project brief review for freelancers and small teams** — *See the consequences of a decision before committing to it.*

Submitted by **Neural Ninjas** (Shrea Shetty, Yugandhara Pawar, Shubham Surve, Gagan Panwar — Fr. Conceicao Rodrigues Institute of Technology, Vashi).

## Core Capabilities

1. **EvidenceLock**: Extracts deliverables, constraints, and timelines from a pasted client request and checks every quote against the original text. Flags vague terms (`"modern"`, `"fast"`, `"ASAP"`), preserves negative constraints (`"no online payments"`), flags contradictions (`"three pages and five pages"`), and downgrades unsupported AI quotes for human review.
2. **ScopeIQ**: Side-by-side what-if scope preview backed by a JSON decision dependency graph (`backend/app/data/decision_graph.json`). Evaluates options on a temporary deep copy so previews never alter the confirmed brief.
3. **ClarityLoop**: Records actual client answers, updates affected checklist items with `client_clarification` provenance, skips irrelevant follow-up questions, adds checkable acceptance criteria, and supports full undo via stored review snapshots.

## Technology Stack

- **Frontend**: React, Vite, Tailwind CSS (`frontend/`)
- **Backend**: Python, FastAPI, Pydantic (`backend/`)
- **AI & Rules**: Gemini API (server-side `GEMINI_API_KEY`, optional) + Python rule engine & JSON decision graph
- **Storage**: Supabase Postgres stores account-owned briefs and favorites. Supabase Auth provides email and password sign-in.
- **Deployment**: Vercel (`frontend/vercel.json`) + Render (`render.yaml`)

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

## Account storage

Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` on the FastAPI service.
The frontend gets the project's public configuration from `/api/health`.
FastAPI uses each signed-in user's token so Supabase row-level security applies
to every brief operation. Local backend unit tests use in-memory storage when
no project is configured.

For a fresh Supabase project, use a `public.review_snapshots` table with a UUID
primary key, an owner referencing `auth.users`, a JSONB snapshot, and a
timestamp. Enable row-level security before granting access:

```sql
create table public.review_snapshots (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  snapshot jsonb not null,
  updated_at timestamptz not null default now()
);
create index review_snapshots_owner_updated
  on public.review_snapshots (user_id, updated_at desc);
alter table public.review_snapshots enable row level security;
revoke all on public.review_snapshots from anon, authenticated;
grant select, insert, update, delete on public.review_snapshots to authenticated;
create policy review_snapshots_owner on public.review_snapshots
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
```

For email confirmation, configure the app URL and its `/auth` redirect in
Supabase Auth and connect an SMTP provider that can deliver to your users.

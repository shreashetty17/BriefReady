# BriefReady

**Project brief review for freelancers and small teams** — *See the consequences of a decision before committing to it.*

Submitted by **Neural Ninjas** (Shrea Shetty, Yugandhara Pawar, Shubham Surve, Gagan Panwar — Fr. Conceicao Rodrigues Institute of Technology, Vashi).

## Core Capabilities

1. **EvidenceLock**: Extracts deliverables, constraints, and timelines from a pasted client request and checks every quote against the original text. Flags vague terms (`"modern"`, `"fast"`, `"ASAP"`), preserves negative constraints (`"no online payments"`), flags contradictions (`"three pages and five pages"`), and downgrades unsupported AI quotes for human review.
2. **ScopeIQ**: Side-by-side what-if scope preview backed by a JSON decision dependency graph (`backend/app/data/decision_graph.json`). Evaluates options on a temporary deep copy so previews never alter the confirmed brief.
3. **ClarityLoop**: Records actual client answers, updates affected checklist items with `client_clarification` provenance, skips irrelevant follow-up questions, adds checkable acceptance criteria, and supports full undo via stored review snapshots.
4. **Project profiles**: Website, mobile app, and data dashboard briefs get profile-specific questions and ScopeIQ comparisons. Other requests use the general brief profile.
5. **Client approval and revisions**: Copy a client-ready draft, record its approval or requested changes, and start a revision. Approved checklist versions stay frozen while later revisions are edited.
6. **Guest workspace**: Visitors can continue without creating an account. Each browser session gets an isolated, temporary workspace for trying the full review flow; the interface explains its temporary storage and recommends synthetic examples.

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
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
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
npm ci
npm run dev
```

Open `http://localhost:5173`.

## Round 3 evidence evaluation

The labelled regression set is in `backend/evaluation/labelled_requests.json`. It contains 30 varied requests. Run the benchmark from `backend/`:

```powershell
python evaluation/evaluate_evidence.py
```

It reports unsupported confirmations, source-quote accuracy, missed labelled critical details, and project-type accuracy. The current labelled-set result is 0 unsupported confirmations, 100% source-quote accuracy, 0 missed labelled critical details, and 100% project-type accuracy. These figures describe this 30-request sample, not all possible client messages.

## Client approval and revisions

In the Overall brief screen, **Share draft for approval** copies the client-ready brief and marks that version as shared. After receiving the client's response outside BriefReady, record approval or paste the requested changes into the feedback field. **Start revision** is required before editing again. The approved checklist remains attached to the session as the immutable approved version, and revision events are stored with the brief. Client responses are recorded by the signed-in owner; the app does not create an unauthenticated public approval link.

## Guest demo workspace

From the homepage, choose **Start Here**, then select **Continue as guest** for a temporary demo or create an account. The separate **Log in** page is for email and password sign-in only. The browser holds a random session token and the API keeps that guest's briefs separate from other guest sessions. Guest briefs are in memory: they disappear when the browser session ends or the service restarts. Use synthetic examples only; sign in for private, durable briefs.

The existing Supabase schema continues to store each brief, approval status, and revision history in the owner's `review_snapshots` JSON record, protected by the existing row-level security policy. No additional database migration is needed.

## Round 3 delivery summary

- **Improve evidence accuracy:** added a versioned 30-request labelled set, deterministic metrics, and regression coverage for unsupported confirmations and source quotes. Latest benchmark: 0 unsupported confirmations, 100% quote accuracy, 0 missed labelled critical details, and 100% project-type accuracy.
- **Expand scope comparisons beyond websites:** added mobile app and data dashboard decision profiles alongside the original website rules.
- **Add client approval and revisions:** added draft sharing via copy, approval and change-request tracking, frozen approved versions, and revision history.
- **Judge access:** added a no-account guest path with session-isolated, temporary brief storage.
- **Reliability:** automated backend coverage includes empty input, invalid AI output, timeout handling, preview isolation, profile-specific questions, approval freeze, and revision persistence.

## Roadmap

1. Add more labelled requests from varied industries and languages; review false positives with freelancers before updating the rules.
2. Add decision profiles for additional project types based on repeated user research.
3. Add a secure, expiring client review link with an approval portal, authorization controls, and audit events.
4. Add exports for signed-off briefs and a comparison view between approved and revised versions.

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

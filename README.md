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
- **Storage and accounts**: Supabase Auth and PostgreSQL for new accounts, reusable rules, and explicitly saved brief copies. The live review, original request, and undo history stay in an in-memory FastAPI session.
- **Deployment**: One Render service serves both React and FastAPI from the same origin.

## Run locally

From the repository root:

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r backend/requirements.txt
cd backend
uvicorn app.main:app --port 8100 --reload --no-access-log
```

In another terminal:

```sh
cd frontend
npm ci
npm run dev
```

Open <http://localhost:5173>. The guest workspace runs with the bundled decision rules when Supabase is unconfigured. Run the backend suite with `cd backend && python -m pytest -q`.

## Configure fresh accounts and publish

1. Create a fresh Supabase project. Apply the SQL in `supabase/migrations/20261211000100_briefready.sql` using the SQL Editor or Supabase CLI. It seeds the reusable project types, fields, decisions, and follow-up rules, and enables row-level security for saved briefs.
2. In Supabase Auth, enable email/password registration and email confirmation. Set the password minimum to 8 or more and configure SMTP for public registration. Add the deployed URL as the Site URL and its exact `/workspace` URL to the redirect allow list. For local sign-up, also allow `http://localhost:5173/workspace`. Open confirmation links in the same browser used for sign-up.
3. Deploy the GitHub branch with the Render Blueprint. Set `SUPABASE_URL` and `VITE_SUPABASE_URL` to the project URL. Set `VITE_SUPABASE_PUBLISHABLE_KEY` to the publishable key and `SUPABASE_SECRET_KEY` to the server-only secret key. To enable optional Gemini extraction, add `GEMINI_API_KEY` to the server environment.
4. For local account testing, copy the two `.env.example` files to `.env` in their respective directories and fill in the Supabase values.

To save a brief, sign in and select **Save a copy to my account** in the Brief step. The private library stores the generated brief and checklist as text. Open **Saved briefs** to read or delete a copy. Evidence, the original client message, and the active edit history remain in the temporary review.

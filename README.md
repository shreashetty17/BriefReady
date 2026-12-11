# BriefReady

**Project brief review for freelancers and small teams** — *See the consequences of a decision before committing to it.*

Submitted by **Neural Ninjas** (Shrea Shetty, Yugandhara Pawar, Shubham Surve, Gagan Panwar — Fr. Conceicao Rodrigues Institute of Technology, Vashi).

## Round 2 judge demo

[Open the public demo](https://briefready-jb7v.onrender.com/demo). It starts with a sample bakery request. No account is needed. [Download the Round 2 project PDF](BriefReady-Round-2.pdf).

1. On **01 · EvidenceLock**, tick the privacy acknowledgment and select **Review request** to open **02 · Review**.
2. Review the evidence and select **Continue to ClarityLoop**.
3. On **03 · ClarityLoop**, compare the ScopeIQ options without changing the brief. Choose a priority question, use the example reply or enter your own, and select **Apply clarification**.
4. Select **Save & open brief** to edit the brief and checklist. Use **Copy draft** to take the brief with you, or **Undo** to reverse the last clarification.

The live demo uses the Python rule engine and bundled decision rules. It retains draft work temporarily. Supabase is connected for account-based storage, and public confirmation email still requires a sender. The free Render service may take a moment to start after inactivity.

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

The default configuration runs the rule engine without an API key. Set `GEMINI_API_KEY` in the Render service only if you want Gemini extraction. The public demo opens directly at `/demo` and uses temporary review sessions.

## Enable Supabase accounts on Render

1. Create a fresh Supabase project and run `supabase/migrations/20261211000200_review_snapshots.sql` in its SQL Editor. Each account can access only its own saved reviews.
2. In Supabase Authentication, enable email/password sign-up, set the Render address as the Site URL, and allow its exact `/dashboard` URL for confirmation redirects. Configure email delivery and open confirmation links in the same browser used for registration.
3. In the Render service's **Environment** page, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to the project's URL and publishable key. Save and rebuild the service so Vite receives both at build time.

Saving a review explicitly to the account includes the original request, evidence, and brief. Reopening restores the saved work as a new active session. The public demo uses per-tab storage and does not carry over to an account.

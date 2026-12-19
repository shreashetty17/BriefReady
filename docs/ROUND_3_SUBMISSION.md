# BriefReady - Round 3 submission pack

Team: Neural Ninjas

## Project links

- Live app: https://briefready-jb7v.onrender.com/
- Source: https://github.com/shreashetty17/BriefReady
- Judge entry: choose **Start Here**, then choose **Continue as guest** for a temporary demo or complete the sign-up form. The separate **Log in** link opens a login-only page.
- Guest data is temporary and isolated by browser session. It is cleared when that browser session ends or the service restarts. Use synthetic input in the guest workspace.

## Product and features

BriefReady turns an unstructured client request into a reviewable project brief.

- **EvidenceLock:** extracts requirements, checks source quotes, highlights the matching source text, and flags vague language, missing details, contradictions, and negative constraints.
- **ClarityLoop:** records client answers, updates affected requirements with clarification provenance, supports undo, and creates checkable acceptance criteria.
- **ScopeIQ:** previews the consequences of alternate answers without changing the confirmed brief.
- **Project profiles:** website, mobile app, and data dashboard decision rules; other requests use the general profile.
- **Brief workspace:** edit and save checklist items, search briefs, favorite them, and revisit saved work.
- **Approval and revisions:** copy a client-ready draft, record approval or requested changes, and keep the approved checklist version frozen while a revision is edited. Client feedback is recorded by the workspace owner; the app does not provide a public client approval portal.
- **Guest workspace:** no-account trial with isolated temporary storage.
- **Guest privacy clarity:** dashboard and analysis copy clearly distinguishes temporary guest storage from account-backed storage, and tells judges to use synthetic text rather than sensitive client information.
- **Client-ready draft clarity:** copied briefs separate confirmed deliverables from rule-engine suggestions so proposed scope is not mistaken for a client commitment.

## Round 2 improvements delivered

1. **Improve evidence accuracy:** a labelled regression set of 30 varied requests measures unsupported confirmations, source-quote accuracy, missed labelled critical details, and project-type accuracy. Latest run: 0 unsupported confirmations, 100% quote accuracy, 0 missed labelled critical details, and 100% project-type accuracy. This is a small labelled sample, not a guarantee for all client requests.
2. **Expand scope comparisons beyond websites:** added decision profiles and comparisons for mobile apps and data dashboards alongside the website profile.
3. **Add client approval and revisions:** added copy-to-share draft, owner-recorded approval/change requests, frozen approved checklist versions, and revision event history. There is no direct client-facing approval URL.

## Additional Round 3 improvements

- Made the guest path easy to test without an account and placed the sample request in the empty dashboard state.
- Clarified that guest data is temporary and should use synthetic examples; account storage is described separately.
- Improved copied brief handoff by separating confirmed deliverables from rule-engine suggestions.
- Kept unsupported source quotes out of the confirmed deliverables checklist.

## Architecture and implementation

- React, Vite, and Tailwind CSS frontend in `frontend/`.
- FastAPI and Pydantic backend in `backend/`.
- Python rule engine validates extracted evidence and manages the decision graph. Gemini is optional and configured server-side; deterministic rules handle analysis when no key is configured.
- Supabase Auth and Postgres persist signed-in users' briefs, with row-level security. Guest workspaces use per-session in-memory stores and are temporary.
- Render deployment is configured in `render.yaml`; frontend hosting/proxy configuration is in `frontend/vercel.json`.
- Approval and revision metadata is stored in each brief snapshot; no additional migration is required by the current implementation.

## Testing evidence

- Backend reliability tests: `cd backend; python -m pytest -v` (13 tests passed in the current verification run).
- Evidence benchmark: `cd backend; python evaluation/evaluate_evidence.py` (30 labelled requests; metrics listed above).
- Frontend production build: `cd frontend; npm ci; npm run build` (passed after the Round 3 guest and export improvements).
- Core failure cases covered in backend tests include empty input, malformed AI output, AI timeout, unsupported quote downgrading, embedded instructions treated as request data, preview isolation, project profiles, and approval/revision behavior.
- Live browser journey: the deployed site returned `status: ok` at `/api/health`; Start Here → Log in → Continue as Guest reached the empty dashboard, the sample request opened, and its EvidenceLock analysis completed. The earlier end-to-end run also covered ClarityLoop, ScopeIQ, refresh recovery, draft sharing, approval, and revision history; the approved snapshot remained visible after revision began.

## Roadmap

1. Grow and independently review the labelled request set across industries, languages, and edge cases.
2. Add further project profiles only when user research supports the decision rules.
3. Build an optional secure, expiring client review link with authorization checks and audit history.
4. Add polished export and approved-versus-revised comparison for client handoff.

## Submission checklist for the team leader

- [ ] Submit one team entry before the deadline.
- [ ] Include the live link, source repository, and final product PDF.
- [ ] Include the feature list, technical architecture/implementation summary, the exact three Round 2 improvements, testing details, and roadmap.
- [ ] Confirm the final deployment serves the latest commit and that all three Round 2 commitments match the original Round 2 PDF exactly.
- [ ] Confirm that the work was produced inside the event window. This is a team certification; it cannot be established by this document.

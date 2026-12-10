# BriefReady

BriefReady turns a pasted client request into a source-linked requirement review, an editable project brief, a deliverables checklist, and ranked clarification questions.

## Run locally

Use Python 3.10 or newer. No packages or API keys are required.

```sh
python3 server.py
```

Open <http://localhost:3000>. Guest mode includes bakery, portfolio, and mobile app demos. Each starts with a sample client request and a sample reply you can preview and apply. You can also review your own request. Create an account to save and reopen briefs.

- **Projects** lists saved briefs with search, reopen, and delete.
- **Intake** captures the project title and client request.
- **Review** highlights exact quotes, filters requirements by status, previews scope options, and shows deliverables added or removed by a client reply before applying it. Applied replies have a traceable decision log and can be undone.
- **Brief** provides an editable draft, a deliverables checklist, and copy, plain-text download, and a print layout for saving as PDF.

## Data and hosting

Extraction uses browser-based rules for website projects with a general fallback. Review classifications before sharing a brief.

Guest drafts stay in the open tab. Clicking **Save brief** stores the original request, replies, checklist, and draft in a private account. SQLite persists data in `.briefready.sqlite3` by default. Passwords are salted and hashed with PBKDF2, and sessions use HTTP-only cookies. Email verification and password recovery are outside this demo.

For a hosted demo, use HTTPS at the reverse proxy and run `python3 server.py --host 0.0.0.0 --secure-cookie --database /path/to/persistent/briefready.sqlite3`. The built-in server is intended for local development and single-instance demos. Keep the database on a private persistent volume.

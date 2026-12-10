# BriefReady

BriefReady turns a pasted client request into a source-linked requirement review, an editable project brief, a deliverables checklist, and a ranked list of clarification questions.

## Run locally

From the project directory, run:

```sh
python3 -m http.server 3000
```

Open <http://localhost:3000> and choose **Try bakery example** or paste your own request.

- Select a requirement to highlight its exact quote in the original message or a recorded client reply.
- Compare two ScopeIQ options for an open decision. Previewing leaves the brief unchanged.
- Review and apply an actual client reply in ClarityLoop. Undo restores the previous review state.
- Edit and copy the brief, or copy questions and the checklist separately. Manual edits persist through reply updates in the same tab.

This implementation uses local JavaScript rules for the website checklist and general fallback. The proposal's Gemini, FastAPI, and Supabase services are not used. No client requests or drafts are sent to a server or stored after the tab is closed. Rules have limited language coverage, so review classifications before sharing a brief.

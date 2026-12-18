import fs from 'node:fs';
import path from 'node:path';

const out = 'C:/Users/pra_s/Documents/Codex/2026-12-18/https-briefready-jb7v-onrender-com-https/outputs/BriefReady_Round_3_Product.pdf';
fs.mkdirSync(path.dirname(out), { recursive: true });

const pages = [
  {
    eyebrow: 'ROUND 3 PRODUCT SUBMISSION', title: 'BriefReady', subtitle: 'Neural Ninjas | Evidence-led project clarity for freelancers and small teams',
    sections: [
      ['The product', 'BriefReady turns a messy client message into a brief that is easier to verify, clarify, compare, and hand off. It keeps the original request visible so the team can see which details came from the client and which still need an answer.'],
      ['Project links', 'Live app: https://briefready-jb7v.onrender.com/  |  Source: https://github.com/shreashetty17/BriefReady'],
      ['Judge access', 'Open the live app, choose Log in, then Continue as guest. No password or account creation is required. Guest workspaces are isolated and temporary; their data is cleared when the browser session ends or the service restarts. Use synthetic examples.'],
      ['Try the main journey', '1. Paste a client request.  2. Review confirmed, unclear, and missing requirements with source evidence.  3. Record a client answer or compare scope options.  4. Review and save the brief.  5. Copy a draft for approval, then record approval or requested changes.'],
      ['Example request', 'Build a modern website for my bakery with online ordering. I need it ASAP.'],
    ],
  },
  {
    eyebrow: 'FEATURES', title: 'What the product includes',
    sections: [
      ['EvidenceLock', 'Extracts project requirements and checks every confirmed quote against the original request. Highlights the matching words, flags vague language and contradictions, preserves negative constraints, and downgrades unsupported claims for human review.'],
      ['ClarityLoop', 'Collects actual client answers, updates affected checklist items with clarification provenance, adds acceptance criteria, and supports undo.'],
      ['ScopeIQ', 'Previews alternative scope choices and the follow-up questions they unlock. A preview runs on a copy and does not alter the confirmed brief.'],
      ['Project profiles', 'Decision questions and comparisons for websites, mobile apps, and data dashboards. Other requests use a general profile.'],
      ['Workspace and handoff', 'Create, edit, search, favorite, and revisit briefs. Copy a client-ready draft, record approval or requested changes, and start a revision while preserving the approved checklist version.'],
      ['Guest access', 'Start without an account in a session-isolated temporary workspace. Sign in for durable private briefs.'],
    ],
  },
  {
    eyebrow: 'ROUND 2 COMMITMENTS', title: 'Three improvements delivered',
    sections: [
      ['1. Evidence accuracy', 'Added a labelled regression set of 30 varied requests. It measures unsupported confirmations, source-quote accuracy, missed labelled critical details, and project-type accuracy. Recorded result: 0 unsupported confirmations, 100% source-quote accuracy, 0 missed labelled critical details, and 100% project-type accuracy. This result applies to the labelled sample only.'],
      ['2. Scope comparisons', 'Added mobile app and data dashboard profiles and decision comparisons alongside the website profile.'],
      ['3. Client approval and revisions', 'Added draft copy for sharing, owner-recorded approval or change requests, immutable approved checklist snapshots, and revision history. Client replies are recorded by the workspace owner; there is no public client approval portal.'],
      ['Evidence location', 'The labelled cases and benchmark runner are in backend/evaluation/. Run python evaluation/evaluate_evidence.py from backend/.'],
    ],
  },
  {
    eyebrow: 'TECHNICAL SUMMARY', title: 'Architecture and implementation',
    sections: [
      ['Frontend', 'React, Vite, and Tailwind CSS. The frontend manages the workspace flow, review steps, evidence display, scope previews, approval actions, and guest entry.'],
      ['Backend', 'FastAPI and Pydantic APIs. A Python rule engine validates evidence, assembles briefs, applies clarifications, and evaluates the decision graph. Gemini is optional, runs server-side, and is backed by deterministic rules.'],
      ['Data and access', 'Supabase Auth and Postgres persist signed-in users\' briefs and favorites with row-level security. Guest sessions use isolated in-memory stores and do not persist across a service restart.'],
      ['Deploy and run', 'Render configuration is in render.yaml; frontend proxy/hosting configuration is in frontend/vercel.json. Clone the repository, install backend requirements, run FastAPI on port 8000, then run npm ci and npm run dev from frontend/. Full commands are in README.md.'],
      ['Storage note', 'Approval status and revision events live in the brief snapshot. No separate migration is needed by the current implementation.'],
    ],
  },
  {
    eyebrow: 'QUALITY AND NEXT STEPS', title: 'Testing, limits, and roadmap',
    sections: [
      ['Automated checks', 'Backend reliability coverage includes empty input, invalid model output, timeout handling, unsupported source quotes, instruction-like text in client input, preview isolation, project profiles, and approval/revision behavior. The 30-case evidence benchmark is separate from the unit tests.'],
      ['Recorded status', 'A prior run reported 13 backend tests passed and the evidence benchmark reported 0 unsupported confirmations, 100% source-quote accuracy, 0 missed labelled critical details, and 100% project-type accuracy. The frontend production build passed after the sample-entry UI change. The deployed browser journey covered guest entry, sample analysis, clarification, scope comparison, brief refresh recovery, approval recording, revision start, and preservation of the approved snapshot.'],
      ['Known limits', 'Guest briefs are temporary. Client approval is recorded by the workspace owner rather than through a public client portal. The labelled benchmark is small and cannot establish accuracy on all real-world messages.'],
      ['Roadmap', '1. Expand and independently review the labelled set across industries, languages, and edge cases.  2. Add project profiles only when user research supports their rules.  3. Build an optional secure, expiring client review link with authorization and audit history.  4. Add client-ready exports and approved-versus-revised comparisons.'],
      ['Before submitting', 'The team leader should confirm the Round 2 commitments match the original submission exactly, verify the latest deployment, rerun the build and end-to-end journey, confirm the event-window rule with the team, and submit one complete team entry before the deadline.'],
    ],
  },
];

const esc = (s) => s.replaceAll('\\', '\\\\').replaceAll('(', '\\(').replaceAll(')', '\\)');
const ascii = (s) => s.normalize('NFKD').replace(/[^\x20-\x7E]/g, '-');
const wrap = (text, width=93) => {
  const words = ascii(text).split(/\s+/); const lines=[]; let line='';
  for (const word of words) {
    if (!word) continue;
    if (line && line.length + word.length + 1 > width) { lines.push(line); line=word; }
    else line += (line ? ' ' : '') + word;
  }
  if (line) lines.push(line);
  return lines;
};
const rgb = (r,g,b) => `${r} ${g} ${b}`;
const objects = [];
const addObj = (s) => { objects.push(s); return objects.length; };
const catalogId = addObj('');
const pagesId = addObj('');
const fontId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
const boldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
const pageIds = [];

pages.forEach((page, idx) => {
  const cmds=[]; const text=(x,y,size,font,color,str)=>cmds.push(`BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x} ${y} Tm (${esc(ascii(str))}) Tj ET`);
  cmds.push(`${rgb(11,19,43)} rg 0 700 612 92 re f`);
  cmds.push(`${rgb(36,72,232)} rg 36 676 7 7 re f`);
  text(54, 758, 10, 'F2', rgb(255,255,255), page.eyebrow);
  text(54, 724, idx === 0 ? 30 : 24, 'F2', rgb(255,255,255), page.title);
  if (page.subtitle) text(54, 704, 10, 'F1', rgb(213,222,246), page.subtitle);
  let y=653;
  for (const [heading, body] of page.sections) {
    if (y < 115) break;
    text(48, y, 13, 'F2', rgb(11,19,43), heading);
    y -= 19;
    const lines=wrap(body);
    for (const line of lines) { text(48, y, 9.5, 'F1', rgb(50,62,84), line); y -= 14; }
    y -= 15;
  }
  cmds.push(`${rgb(11,19,43)} RG 48 48 m 564 48 l S`);
  text(48, 30, 8, 'F1', rgb(90,101,121), 'BRIEFREADY  |  ROUND 3');
  text(525, 30, 8, 'F2', rgb(90,101,121), `${idx+1} / ${pages.length}`);
  const stream=cmds.join('\n');
  const contentId=addObj(`<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`);
  const pageId=addObj(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontId} 0 R /F2 ${boldId} 0 R >> >> /Contents ${contentId} 0 R >>`);
  pageIds.push(pageId);
});
objects[catalogId-1]='<< /Type /Catalog /Pages '+pagesId+' 0 R >>';
objects[pagesId-1]=`<< /Type /Pages /Kids [${pageIds.map(id=>`${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

let pdf='%PDF-1.4\n%BriefReady\n'; const offsets=[0];
objects.forEach((obj,i)=>{ offsets.push(Buffer.byteLength(pdf)); pdf+=`${i+1} 0 obj\n${obj}\nendobj\n`; });
const xref=Buffer.byteLength(pdf); pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
for(let i=1;i<offsets.length;i++) pdf+=`${String(offsets[i]).padStart(10,'0')} 00000 n \n`;
pdf+=`trailer\n<< /Size ${objects.length+1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
fs.writeFileSync(out,pdf,'binary');
console.log(out,fs.statSync(out).size,'bytes');

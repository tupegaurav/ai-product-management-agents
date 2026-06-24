PM Agent OS
A multi-agent product-management automation platform built on n8n. One router workflow
reads an incoming request and dispatches it to the right specialist agent, which returns
a finished artifact (PRD, sprint plan, stakeholder report, or market research summary).
This repo contains the control-room frontend (static HTML/CSS/JS, no build step) and
the n8n workflow exports that power it.
Repo structure
```
pm-agent-os/
├── index.html              # dashboard markup
├── css/
│   └── styles.css          # all styling
├── js/
│   ├── config.js           # agent list + webhook paths — EDIT THIS
│   └── app.js              # diagram render, agent test calls, router console
├── workflows/               # n8n workflow exports (import these into n8n)
│   ├── 01-CPO-Orchestrator-Router.json
│   ├── PRD Writer.json
│   ├── Sprint Planner.json
│   ├── Stakeholder Reporter.json
│   └── Market Researcher.json
├── .gitignore
└── README.md
```
Agents
Agent	Role	Workflow file
CPO Orchestrator Router	Reads the request, decides which agent should handle it, dispatches, aggregates the response	`01-CPO-Orchestrator-Router.json`
PRD Writer	Drafts a full PRD from a one-line brief, saves to Google Drive	`PRD Writer.json`
Sprint Planner	Breaks a goal into a sprint plan, pushes tickets to Notion	`Sprint Planner.json`
Stakeholder Reporter	Turns raw project updates into a stakeholder-ready status report	`Stakeholder Reporter.json`
Market Researcher	Produces a market research summary for a product idea or competitor set	`Market Researcher.json`
Setup
1. Import the workflows into n8n
In your n8n instance: Workflows → Import from File for each file under `workflows/`.
Activate each one and note its webhook URL (Webhook node → "Production URL").
2. Point the frontend at your n8n instance
Open `js/config.js` and either:
set `DEFAULT_BASE_URL` to your n8n webhook base (e.g. `https://your-instance.app.n8n.cloud/webhook`), or
leave it blank and paste the base URL into the input field at the top of the page — it's saved in the browser via `localStorage`, no rebuild needed.
If your webhook paths differ from the defaults (`/cpo-orchestrator`, `/prd-writer`, etc.), update the `path` field for each agent in `AGENTS`.
3. Run it
No build step — just open `index.html`, or serve the folder:
```bash
python3 -m http.server 8000
# visit http://localhost:8000
```
4. Test
Each agent card has a Run test button that POSTs `{ "request": "Test ping for <agent>" }`
to that agent's webhook and reports reachable / unreachable. The Router console section
sends a real request through `01-CPO-Orchestrator-Router` and logs the full response.
CORS note
n8n webhooks don't allow cross-origin requests by default. If the dashboard's fetch calls fail
with a CORS error in the browser console, add a "Respond to Webhook" header
`Access-Control-Allow-Origin: *` (or your specific frontend origin) in each workflow, or put
both the frontend and n8n behind the same domain.
Push to GitHub
```bash
cd pm-agent-os
git init
git add .
git commit -m "PM Agent OS: control room frontend + workflow exports"
git branch -M main
git remote add origin https://github.com/tupegaurav/<your-repo-name>.git
git push -u origin main
```
To host the frontend for free: repo Settings → Pages → Deploy from branch `main` / root.
(The `workflows/` folder is just reference material — it doesn't need to be served, only the
n8n instance needs those files imported.)

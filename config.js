// PM Agent OS — configuration
// Edit AGENTS' "path" values to match your actual n8n webhook paths/IDs.
// BASE URL is set from the UI (saved to localStorage) or defaults to DEFAULT_BASE_URL below.

const DEFAULT_BASE_URL = "https://your-instance.app.n8n.cloud/webhook";

const AGENTS = [
  {
    id: "router",
    name: "CPO Orchestrator Router",
    desc: "Reads the incoming request, decides which specialist agent should handle it, dispatches, and aggregates the response.",
    path: "/cpo-orchestrator",
    workflowFile: "01-CPO-Orchestrator-Router.json"
  },
  {
    id: "prd",
    name: "PRD Writer",
    desc: "Drafts a full product requirements document from a one-line brief and saves it to Google Drive.",
    path: "/prd-writer",
    workflowFile: "PRD Writer.json"
  },
  {
    id: "sprint",
    name: "Sprint Planner",
    desc: "Breaks a goal into a sprint plan with tickets and estimates, and pushes it to a Notion database.",
    path: "/sprint-planner",
    workflowFile: "Sprint Planner.json"
  },
  {
    id: "stakeholder",
    name: "Stakeholder Reporter",
    desc: "Generates a stakeholder-ready status report from raw project updates and saves it to Google Drive.",
    path: "/stakeholder-reporter",
    workflowFile: "Stakeholder Reporter.json"
  },
  {
    id: "market",
    name: "Market Researcher",
    desc: "Produces a market research summary for a given product idea or competitor set.",
    path: "/market-researcher",
    workflowFile: "Market Researcher.json"
  }
];

// PM Agent OS — app logic
(function () {
  const baseUrlInput = document.getElementById("baseUrl");
  const saveBtn = document.getElementById("saveUrl");
  const diagramWrap = document.getElementById("diagramWrap");
  const agentGrid = document.getElementById("agentGrid");
  const consoleLog = document.getElementById("consoleLog");
  const routerInput = document.getElementById("routerInput");
  const runRouterBtn = document.getElementById("runRouter");

  const STORAGE_KEY = "pmAgentOS.baseUrl";

  function getBaseUrl() {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_BASE_URL;
  }

  function setBaseUrl(url) {
    localStorage.setItem(STORAGE_KEY, url.replace(/\/$/, ""));
  }

  baseUrlInput.value = getBaseUrl();
  saveBtn.addEventListener("click", () => {
    if (baseUrlInput.value.trim()) {
      setBaseUrl(baseUrlInput.value.trim());
      flashSaved();
    }
  });

  function flashSaved() {
    const original = saveBtn.textContent;
    saveBtn.textContent = "Saved";
    setTimeout(() => (saveBtn.textContent = original), 1200);
  }

  // ---------- Architecture diagram ----------
  function renderDiagram() {
    const agentNodes = AGENTS.filter((a) => a.id !== "router");
    const colW = 180;
    const startX = 40;
    const routerX = 20;
    const agentsStartY = 40;
    const gapY = 70;
    const svgH = agentsStartY + agentNodes.length * gapY + 20;

    let agentBoxes = "";
    let lines = "";
    agentNodes.forEach((a, i) => {
      const y = agentsStartY + i * gapY;
      agentBoxes += `
        <rect x="${startX + 260}" y="${y}" width="220" height="46" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
        <text x="${startX + 270}" y="${y + 28}" font-family="IBM Plex Mono, monospace" font-size="12" fill="#15171C">${a.name}</text>
      `;
      lines += `<path d="M ${startX + 150} ${agentsStartY + (agentNodes.length * gapY) / 2 - gapY / 2} C ${startX + 200} ${y + 23}, ${startX + 220} ${y + 23}, ${startX + 258} ${y + 23}" stroke="var(--line)" fill="none" stroke-width="1.5"/>`;
    });

    diagramWrap.innerHTML = `
    <svg viewBox="0 0 700 ${svgH}" width="100%" height="${svgH}" xmlns="http://www.w3.org/2000/svg" style="--accent:#3B4FE0;--accent-soft:#ECEFFD;--line:#E4E5E9;">
      <rect x="${startX - 20}" y="${agentsStartY + (agentNodes.length * gapY) / 2 - gapY / 2 - 23}" width="170" height="46" rx="8" fill="#15171C"/>
      <text x="${startX - 8}" y="${agentsStartY + (agentNodes.length * gapY) / 2 - gapY / 2}" font-family="IBM Plex Mono, monospace" font-size="12" fill="#fff">CPO Router</text>
      ${lines}
      ${agentBoxes}
    </svg>`;
  }

  // ---------- Agent cards ----------
  function renderAgents() {
    agentGrid.innerHTML = AGENTS.map((a) => `
      <div class="card" data-id="${a.id}">
        <div class="agent-name">${a.name}</div>
        <div class="agent-desc">${a.desc}</div>
        <span class="agent-path mono">${a.path}</span>
        <div class="status-row"><span class="dot" id="dot-${a.id}"></span><span id="status-${a.id}">not tested</span></div>
        <button class="btn ghost small run-btn" data-id="${a.id}">Run test</button>
      </div>
    `).join("");

    document.querySelectorAll(".run-btn").forEach((btn) => {
      btn.addEventListener("click", () => testAgent(btn.dataset.id));
    });
  }

  async function testAgent(id) {
    const agent = AGENTS.find((a) => a.id === id);
    const dot = document.getElementById(`dot-${id}`);
    const status = document.getElementById(`status-${id}`);
    status.textContent = "calling…";
    dot.className = "dot warn";

    const url = getBaseUrl() + agent.path;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request: `Test ping for ${agent.name}` })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json().catch(() => ({}));
      dot.className = "dot ok";
      status.textContent = "reachable";
      appendLog(agent.name, true, data);
    } catch (err) {
      dot.className = "dot err";
      status.textContent = "unreachable";
      appendLog(agent.name, false, { error: err.message, url });
    }
  }

  // ---------- Router console ----------
  runRouterBtn.addEventListener("click", async () => {
    const text = routerInput.value.trim();
    if (!text) return;
    const router = AGENTS.find((a) => a.id === "router");
    const url = getBaseUrl() + router.path;
    runRouterBtn.disabled = true;
    runRouterBtn.textContent = "Sending…";
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request: text })
      });
      const data = await res.json().catch(() => ({ note: "Non-JSON response" }));
      appendLog("CPO Orchestrator Router", res.ok, data);
    } catch (err) {
      appendLog("CPO Orchestrator Router", false, { error: err.message, url });
    } finally {
      runRouterBtn.disabled = false;
      runRouterBtn.textContent = "Send to router";
    }
  });

  function appendLog(label, ok, payload) {
    const empty = consoleLog.querySelector(".log-empty");
    if (empty) empty.remove();
    const entry = document.createElement("div");
    entry.className = "log-entry";
    const time = new Date().toLocaleTimeString();
    entry.innerHTML = `
      <div><span class="t">${time}</span> · <strong>${label}</strong> · <span class="${ok ? "ok-tag" : "err-tag"}">${ok ? "ok" : "failed"}</span></div>
      <pre>${escapeHtml(JSON.stringify(payload, null, 2))}</pre>
    `;
    consoleLog.prepend(entry);
  }

  function escapeHtml(str) {
    return str.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  }

  renderDiagram();
  renderAgents();
})();

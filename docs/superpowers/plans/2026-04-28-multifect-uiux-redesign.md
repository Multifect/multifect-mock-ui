# Multifect UI/UX Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the 5-item UI/UX redesign in `multifect-mock-ui/` per `docs/superpowers/specs/2026-04-28-multifect-uiux-redesign-design.md` — adds personal AI 分身, Cockpit, 企业设置, two-tier roles, and a restructured sidebar.

**Architecture:** Static HTML/CSS/JS single-page mock. Each "page" is a `<section class="page" data-page="x">` block in `index.html`; page switching driven by sidebar `data-page` clicks via `app.js`. New pages append to `index.html`; new styles append to `styles.css`; new behaviors append to `app.js`. Role gating is done by toggling a `body` class (`role-admin` / `role-employee`); CSS hides admin-only sidebar sections in employee mode.

**Tech Stack:** Vanilla HTML, CSS, JS. No build step. No test framework. Verification = open `index.html` in browser, click around, verify visually.

**Key files:**
- `index.html` (1985 lines) — all page sections inline
- `styles.css` (2035 lines) — all styles
- `app.js` (169 lines) — page navigation + interactions

**TDD adaptation:** No test infra exists in this project. Tasks substitute "browser verification" for automated tests. Each task ends with concrete checks: open `index.html`, perform actions, confirm expected visual result.

---

## Pre-flight

The repo has uncommitted changes from before this plan was written: `app.js`, `index.html`, `styles.css`. **Do not start until those are either committed or stashed** — otherwise diffs will entangle and rollback gets hard.

```bash
cd /Users/username/parasail/multifect-mock-ui
git status
# If WIP is real and wanted: git add . && git commit -m "WIP: pre-redesign baseline"
# If WIP is stale/scratch: git stash
```

---

## File Structure

All work happens in 3 files. No new files are created.

| File | Touched by tasks |
|------|------------------|
| `index.html` | T1 (sidebar+header), T2 (sidebar restructure), T3 (Dashboard), T4 (Cockpit add), T5 (企业设置 add), T6 (My AI add), T7 (People add), T8 (feed updates), T9 (Agent Detail), T10 (Agents copy), T11 (Issues filter), T12 (Workflows scoping) |
| `styles.css` | T1, T2, T3, T4, T5, T6, T7, T8, T11, T12 |
| `app.js` | T1, T2, T5, T6, T11 |

Convention: append new CSS at the bottom of `styles.css` under a comment header like `/* ===== Cockpit ===== */`. Append new JS at the bottom of the IIFE in `app.js` before the closing `})();`.

---

## Task 1: Role state + role switcher control

**Files:**
- Modify: `index.html` (every page header that has `.head-actions`, plus a control region — about 8 spots, all with class `.head-actions`)
- Modify: `styles.css` (append role-switcher styles, add `body.role-employee` rule placeholders)
- Modify: `app.js` (add role state, body class, switcher handler)

This is the foundation: every later task assumes a role is set and a `body` class reflects it.

- [ ] **Step 1: Add role-switcher HTML snippet to every page header**

In `index.html`, find each `<div class="head-actions">` (search: `head-actions`). Inject this snippet as the FIRST child:

```html
<div class="role-switcher">
  <span class="rs-label">View as</span>
  <select class="rs-select" id="role-select-NN">
    <option value="admin" selected>Admin · Mira H.</option>
    <option value="employee">Employee · James R.</option>
  </select>
</div>
```

`NN` = a unique numeric suffix per page (1, 2, 3...) so DOM IDs don't collide. Apply to all `.head-actions` instances (Dashboard, Issues, Workflows, Workflow Detail, Builder, Agents, Agent Detail, Agent Chat, etc.). For pages that have no `.head-actions`, skip — the switcher only appears on top-level pages.

- [ ] **Step 2: Append role-switcher CSS**

Append to `styles.css`:

```css
/* ===== Role Switcher ===== */
.role-switcher {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border: 1px solid rgba(26,26,23,0.12);
  border-radius: 6px;
  background: #fafaf6;
  font-family: 'Geist Mono', monospace;
  font-size: 12px;
  margin-right: 12px;
}
.rs-label { color: #7a7a73; text-transform: uppercase; letter-spacing: 0.06em; }
.rs-select {
  border: none;
  background: transparent;
  font-family: 'Geist', sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: #1a1a17;
  cursor: pointer;
}

/* employee-mode visibility primitives (used in later tasks) */
body.role-employee [data-role-only="admin"] { display: none !important; }
body.role-admin    [data-role-only="employee"] { display: none !important; }
```

- [ ] **Step 3: Wire role state in app.js**

Inside the IIFE in `app.js`, add this block before the `})();` close:

```javascript
// ===== Role state =====
const ROLE_KEY = 'multifect:role';
function applyRole(role) {
  document.body.classList.remove('role-admin', 'role-employee');
  document.body.classList.add('role-' + role);
  // sync all role-select dropdowns
  document.querySelectorAll('.rs-select').forEach(sel => { sel.value = role; });
  // sync sidebar user-tag display
  const tag = document.querySelector('.user-tag');
  if (tag) {
    if (role === 'admin') {
      tag.innerHTML = '<div class="avatar avatar-sm" style="background:#1a1a17;color:#f5f1e8">M</div>'
        + '<div><div class="user-name">Mira Hadley</div><div class="user-role">Workspace Admin</div></div>';
    } else {
      tag.innerHTML = '<div class="avatar avatar-sm" style="background:#c23b22;color:#f5f1e8">J</div>'
        + '<div><div class="user-name">James R.</div><div class="user-role">Engineering</div></div>';
    }
  }
  try { localStorage.setItem(ROLE_KEY, role); } catch (e) {}
}
let initialRole = 'admin';
try {
  const saved = localStorage.getItem(ROLE_KEY);
  if (saved === 'admin' || saved === 'employee') initialRole = saved;
} catch (e) {}
applyRole(initialRole);
document.addEventListener('change', (e) => {
  if (e.target && e.target.classList.contains('rs-select')) {
    applyRole(e.target.value);
  }
});
```

- [ ] **Step 4: Browser verification**

Open `index.html` in a browser. Confirm:
- Role switcher appears in top-right of pages with `.head-actions`
- Default = "Admin · Mira H."; sidebar footer shows "Mira Hadley / Workspace Admin"
- Switch to "Employee · James R."; sidebar footer changes to "James R. / Engineering"
- Reload → role persists
- Body has class `role-admin` or `role-employee` (DevTools)

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css app.js
git commit -m "feat(roles): add role state + top-right role switcher"
```

---

## Task 2: Sidebar restructure (ADMIN > MY > TEAM > DEMO)

**Files:**
- Modify: `index.html` lines 27-41 (the `<nav class="nav">` block) and lines 43-54 (sidebar foot)
- Modify: `styles.css` (append nav-section spacing, demo-note style)

Currently the sidebar has one section "Workspace" and a "Demo" section. Replace with the spec's 4-section structure.

- [ ] **Step 1: Replace `<nav class="nav">` block**

Replace `index.html` lines 27-41 (`<nav class="nav">` ... `</nav>`) with:

```html
<nav class="nav">
  <div class="nav-section" data-role-only="admin">Admin</div>
  <a class="nav-item" data-page="cockpit" data-role-only="admin"><span class="nav-num">A1</span> Cockpit</a>
  <a class="nav-item" data-page="settings" data-role-only="admin"><span class="nav-num">A2</span> 企业设置</a>
  <a class="nav-item" data-page="builder" data-role-only="admin"><span class="nav-num">A3</span> Workflow Builder</a>

  <div class="nav-section">My</div>
  <a class="nav-item" data-page="dashboard"><span class="nav-num">M1</span> Dashboard</a>
  <a class="nav-item" data-page="my-ai"><span class="nav-num">M2</span> My AI</a>
  <a class="nav-item" data-page="my-issues"><span class="nav-num">M3</span> My Issues</a>

  <div class="nav-section">Team</div>
  <a class="nav-item" data-page="issues" data-role-only="admin"><span class="nav-num">T1</span> Issues</a>
  <a class="nav-item" data-page="workflows"><span class="nav-num">T2</span> Workflows</a>
  <a class="nav-item" data-page="agents"><span class="nav-num">T3</span> Agents</a>
  <a class="nav-item" data-page="people"><span class="nav-num">T4</span> People</a>

  <div class="nav-section">Demo Pages</div>
  <div class="nav-note">以下页面均可从上方实际页面自然点击进入,此处仅为 demo 跳转方便而保留。</div>
  <a class="nav-item nav-demo" data-page="issue-detail"><span class="nav-num">D1</span> Issue Detail</a>
  <a class="nav-item nav-demo" data-page="workflow-detail"><span class="nav-num">D2</span> Workflow Detail</a>
  <a class="nav-item nav-demo" data-page="agent-detail"><span class="nav-num">D3</span> Agent Detail</a>
  <a class="nav-item nav-demo" data-page="agent-chat"><span class="nav-num">D4</span> Agent Chat</a>
  <a class="nav-item nav-demo" data-page="new-issue"><span class="nav-num">D5</span> New Issue Modal</a>
</nav>
```

Notes:
- `my-issues` / `cockpit` / `settings` / `my-ai` / `people` are NEW page IDs (sections built in later tasks). Until those tasks land, clicking them will silently do nothing — that's acceptable mid-plan.
- `issues` (Team > Issues) and `my-issues` (My > My Issues) point to different pages for now; T11 unifies them.

- [ ] **Step 2: Strip the old token meter from sidebar footer**

In `index.html` lines 43-54, replace the `<div class="sidebar-foot">` block with:

```html
<div class="sidebar-foot">
  <div class="user-tag">
    <div class="avatar avatar-sm" style="background:#1a1a17;color:#f5f1e8">M</div>
    <div><div class="user-name">Mira Hadley</div><div class="user-role">Workspace Admin</div></div>
  </div>
</div>
```

(Token meter and ⚙ Settings link are removed; settings now lives in ADMIN > 企业设置, ops metrics live in Cockpit.)

- [ ] **Step 3: Append CSS for nav sections + demo note**

Append to `styles.css`:

```css
/* ===== Sidebar new sections ===== */
.nav-section {
  margin-top: 18px;
  padding: 0 14px;
  font-family: 'Geist Mono', monospace;
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #7a7a73;
}
.nav-section:first-of-type { margin-top: 0; }
.nav-note {
  padding: 4px 14px 8px;
  font-size: 10.5px;
  line-height: 1.4;
  color: #9a9a93;
  font-style: italic;
}
.nav-demo .nav-num { color: #b8932f; }
```

- [ ] **Step 4: Browser verification**

Open `index.html`. Confirm:
- Sidebar shows 4 sections in order: Admin, My, Team, Demo Pages
- "以下页面均可..." italic note appears under Demo Pages header
- Switch role to Employee: ADMIN section + items + section header should disappear; My should be first; Team > Issues should be hidden
- All existing nav clicks still work (Workflow Builder still goes to builder, etc.)
- Demo Pages section items navigate to existing detail pages

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css
git commit -m "feat(sidebar): restructure to ADMIN/MY/TEAM/DEMO sections"
```

---

## Task 3: Dashboard → personal Dashboard

**Files:**
- Modify: `index.html` lines 63-247 (the `<section class="page" data-page="dashboard">` block)
- Modify: `styles.css` (append small classes if needed)

Replace the org-wide Dashboard with a personal Dashboard. Today's content (token chart, activity feed, agents-online stat) moves to Cockpit in T4 — keep a copy of that content available for T4 (paste into the Cockpit section). For now: rewrite Dashboard.

- [ ] **Step 1: Save current dashboard content for later use in T4**

Before editing, copy the current Dashboard's two `<div class="panel">` blocks (the token chart panel and the activity feed panel), and the `<div class="stat-row">` block, into a scratch file or your editor's clipboard buffer. T4 will paste these into the Cockpit page.

```bash
# Optional: save to a temp file so it's not lost
sed -n '63,247p' index.html > /tmp/old-dashboard.html
```

- [ ] **Step 2: Replace Dashboard section content**

Replace the inside of `<section class="page" data-page="dashboard">` (lines 63-247, NOT the section tags themselves) with:

```html
<header class="page-head">
  <div>
    <div class="eyebrow">§ Dashboard</div>
    <h1 class="page-title">Good morning, <em class="user-greet">Mira.</em></h1>
    <div class="page-sub">Monday <span class="mono">/ 27 APR 2026 /</span> 09:14 — your workspace</div>
  </div>
  <div class="head-actions">
    <div class="role-switcher">
      <span class="rs-label">View as</span>
      <select class="rs-select" id="role-select-1">
        <option value="admin" selected>Admin · Mira H.</option>
        <option value="employee">Employee · James R.</option>
      </select>
    </div>
    <button class="btn btn-primary">+ New Issue</button>
  </div>
</header>

<!-- My queue -->
<div class="panel">
  <div class="panel-head">
    <div><div class="eyebrow">Fig. 1</div><h3>Awaiting your action</h3></div>
    <div class="panel-controls">
      <div class="seg sm"><button class="on">All</button><button>Approvals</button><button>Replies</button></div>
    </div>
  </div>
  <table class="data-table">
    <thead><tr><th>ID</th><th>Title</th><th>Workflow</th><th>Step</th><th>Waiting</th></tr></thead>
    <tbody>
      <tr><td class="mono">RMB-043</td><td>Conference travel</td><td>Reimbursement</td><td>Mgr Review</td><td>2h 14m</td></tr>
      <tr><td class="mono">BUG-0119</td><td>Push notif crash on Android 14</td><td>Bug Triage</td><td>QA Review</td><td>5h 02m</td></tr>
      <tr><td class="mono">FEAT-094</td><td>Inline comment threads</td><td>Feature Dev</td><td>Spec Review</td><td>1d 03h</td></tr>
    </tbody>
  </table>
</div>

<div class="grid-2">
  <!-- My AI status -->
  <div class="panel">
    <div class="panel-head"><div><div class="eyebrow">Fig. 2</div><h3>My AI status</h3></div></div>
    <div class="ai-status-body">
      <div class="ai-status-row">
        <div class="avatar" style="background:#1a1a17;color:#f5f1e8;position:relative">M<span class="ai-badge">AI</span></div>
        <div>
          <div class="ai-status-name">Mira AI</div>
          <div class="ai-status-meta">● Online · last persona refresh 2 days ago</div>
        </div>
      </div>
      <div class="ai-status-stats">
        <div><b>14</b><span>actions taken on your behalf this week</span></div>
        <div><b>3</b><span>active delegation rules</span></div>
      </div>
      <a class="link link-arrow" data-page="my-ai">Manage your AI →</a>
    </div>
  </div>

  <!-- My workflows -->
  <div class="panel">
    <div class="panel-head"><div><div class="eyebrow">Fig. 3</div><h3>My workflows</h3></div></div>
    <ul class="mini-issues">
      <li class="mini-issue"><span class="mono">Reimbursement</span> — 3 awaiting your review</li>
      <li class="mini-issue"><span class="mono">Bug Triage</span> — 7 in flight, 2 blocked on you</li>
      <li class="mini-issue"><span class="mono">Feature Dev</span> — 1 in spec review</li>
    </ul>
  </div>
</div>

<!-- Personal throughput -->
<div class="stat-row">
  <div class="stat"><div class="stat-label">Resolved this week</div><div class="stat-num">11</div><div class="stat-trend up">▲ 4 wk-over-wk</div></div>
  <div class="stat"><div class="stat-label">Avg response time</div><div class="stat-num">2.3<span class="stat-of">h</span></div><div class="stat-trend">team avg 4.1h</div></div>
  <div class="stat"><div class="stat-label">AI handled for you</div><div class="stat-num">14</div><div class="stat-trend">≈ 6.2 hrs saved</div></div>
</div>
```

- [ ] **Step 3: Append minimal new CSS**

Append to `styles.css`:

```css
/* ===== Dashboard — personal AI status panel ===== */
.ai-status-body { padding: 4px 4px 12px; }
.ai-status-row { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.ai-status-name { font-weight: 600; font-size: 14px; }
.ai-status-meta { font-size: 12px; color: #7a7a73; }
.ai-status-stats { display: flex; gap: 24px; padding: 12px 0; border-top: 1px dashed rgba(26,26,23,0.12); border-bottom: 1px dashed rgba(26,26,23,0.12); margin-bottom: 12px; }
.ai-status-stats > div { display: flex; flex-direction: column; }
.ai-status-stats b { font-family: 'Fraunces', serif; font-size: 28px; font-weight: 500; }
.ai-status-stats span { font-size: 11px; color: #7a7a73; text-transform: uppercase; letter-spacing: 0.04em; }

/* ===== Twin AI badge on avatar ===== */
.avatar .ai-badge {
  position: absolute;
  bottom: -2px;
  right: -4px;
  background: #c23b22;
  color: #f5f1e8;
  font-family: 'Geist Mono', monospace;
  font-size: 8px;
  font-weight: 600;
  padding: 1px 4px;
  border-radius: 3px;
  border: 1.5px solid #f5f1e8;
  letter-spacing: 0.04em;
}
```

- [ ] **Step 4: Browser verification**

Open `index.html`, navigate to Dashboard. Confirm:
- Heading shows "Good morning, Mira."
- "Awaiting your action" table shows 3 rows
- "My AI status" panel shows Mira avatar with red "AI" badge in bottom-right
- "My workflows" list shows 3 items
- 3 personal stat cards at bottom
- Switch role to Employee: greeting still shows "Mira" (acceptable — we'll improve role-aware greeting later if needed); page structure should not break
- "Manage your AI →" link doesn't navigate yet (My AI page not built); no error

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css
git commit -m "feat(dashboard): replace org dashboard with personal landing"
```

---

## Task 4: Cockpit page (admin only)

**Files:**
- Modify: `index.html` (insert new `<section data-page="cockpit">` after the Dashboard section, around line 248)
- Modify: `styles.css` (append cockpit hero styles)

The Cockpit absorbs the OLD Dashboard's panels (token chart, activity feed) into its bottom 运营 section, and adds 3 hero numbers + workflow turnaround + bottlenecks above.

- [ ] **Step 1: Insert Cockpit page section**

In `index.html`, after the closing `</section>` of the Dashboard page (around line 247) and before the Issues page section (line 248), insert:

```html
<!-- ========================================================== -->
<!-- COCKPIT (admin only)                                        -->
<!-- ========================================================== -->
<section class="page" data-page="cockpit">
  <header class="page-head">
    <div>
      <div class="eyebrow">§ Cockpit — Org Efficiency</div>
      <h1 class="page-title">This week, AI gave you back <em>312 hours.</em></h1>
      <div class="page-sub">Week of <span class="mono">21 APR — 27 APR 2026</span> · workspace <b>parasail</b></div>
    </div>
    <div class="head-actions">
      <div class="role-switcher">
        <span class="rs-label">View as</span>
        <select class="rs-select" id="role-select-cockpit">
          <option value="admin" selected>Admin · Mira H.</option>
          <option value="employee">Employee · James R.</option>
        </select>
      </div>
      <div class="seg"><button>7d</button><button class="on">30d</button><button>90d</button><button>YTD</button></div>
    </div>
  </header>

  <!-- HERO: 3 numbers -->
  <div class="cockpit-hero">
    <div class="hero-stat">
      <div class="hero-label">复合效率指数</div>
      <div class="hero-num">78<span class="hero-of">/100</span></div>
      <div class="hero-trend up">▲ 6 wk-over-wk</div>
      <svg class="hero-spark" viewBox="0 0 120 28" preserveAspectRatio="none">
        <path d="M0,22 L20,18 L40,16 L60,12 L80,14 L100,8 L120,6" fill="none" stroke="#c23b22" stroke-width="1.5"/>
      </svg>
    </div>
    <div class="hero-stat">
      <div class="hero-label">节省人时 / 本周</div>
      <div class="hero-num">312<span class="hero-of">hrs</span></div>
      <div class="hero-sub">≈ 8 个 FTE 的工作量</div>
      <div class="hero-trend up">▲ 24% wk-over-wk</div>
    </div>
    <div class="hero-stat">
      <div class="hero-label">准确率</div>
      <div class="hero-num">94.2<span class="hero-of">%</span></div>
      <div class="hero-sub">退回率 5.8%</div>
      <div class="hero-trend up">▲ 1.1pp wk-over-wk</div>
    </div>
  </div>

  <!-- Workflow turnaround AI vs baseline -->
  <div class="panel">
    <div class="panel-head">
      <div><div class="eyebrow">Fig. 1</div><h3>Workflow turnaround — AI vs Q3 2025 baseline</h3></div>
      <div class="panel-controls"><div class="seg sm"><button class="on">Avg</button><button>p50</button><button>p95</button></div></div>
    </div>
    <div class="wf-compare">
      <div class="wf-row">
        <div class="wf-name">Reimbursement Approval</div>
        <div class="wf-bars">
          <div class="wf-bar wf-bar-base" style="width:78%"><span>4.2 days (baseline)</span></div>
          <div class="wf-bar wf-bar-now" style="width:22%"><span>1.2 days (now)</span></div>
        </div>
        <div class="wf-delta">−71%</div>
      </div>
      <div class="wf-row">
        <div class="wf-name">Bug Triage</div>
        <div class="wf-bars">
          <div class="wf-bar wf-bar-base" style="width:62%"><span>2.8 days</span></div>
          <div class="wf-bar wf-bar-now" style="width:38%"><span>1.7 days</span></div>
        </div>
        <div class="wf-delta">−39%</div>
      </div>
      <div class="wf-row">
        <div class="wf-name">Feature Dev — Spec to Merge</div>
        <div class="wf-bars">
          <div class="wf-bar wf-bar-base" style="width:90%"><span>11 days</span></div>
          <div class="wf-bar wf-bar-now" style="width:55%"><span>6.7 days</span></div>
        </div>
        <div class="wf-delta">−39%</div>
      </div>
      <div class="wf-row">
        <div class="wf-name">Customer Support Tier 1</div>
        <div class="wf-bars">
          <div class="wf-bar wf-bar-base" style="width:48%"><span>14 hrs</span></div>
          <div class="wf-bar wf-bar-now" style="width:11%"><span>3.2 hrs</span></div>
        </div>
        <div class="wf-delta">−77%</div>
      </div>
    </div>
  </div>

  <!-- Bottlenecks -->
  <div class="panel">
    <div class="panel-head"><div><div class="eyebrow">Fig. 2</div><h3>瓶颈识别 — 最耗时的 workflow 环节</h3></div></div>
    <table class="data-table">
      <thead><tr><th>Workflow</th><th>Step</th><th>Avg time at step</th><th>Routed to</th><th>Suggestion</th></tr></thead>
      <tbody>
        <tr><td>Feature Dev</td><td>Spec Review</td><td>3.4 days</td><td>Human (PM)</td><td>Add spec-reviewer agent for first pass</td></tr>
        <tr><td>Reimbursement</td><td>CFO Review (>$500)</td><td>1.8 days</td><td>Human (CFO)</td><td>Raise auto-approve ceiling to $750</td></tr>
        <tr><td>Bug Triage</td><td>Repro confirmation</td><td>14 hrs</td><td>Human (QA)</td><td>qa-spotter handles 60% — train on Safari paths</td></tr>
        <tr><td>Customer Support</td><td>Escalation routing</td><td>2.1 hrs</td><td>Mixed</td><td>Already AI-handled; investigate edge cases</td></tr>
        <tr><td>Feature Dev</td><td>QA pre-merge</td><td>9 hrs</td><td>Human (QA)</td><td>code-reviewer + qa-spotter chain</td></tr>
      </tbody>
    </table>
  </div>

  <!-- 运营 section -->
  <div class="cockpit-ops-header">
    <div class="eyebrow">§ Operations</div>
    <h2>运营 — token, activity, infrastructure</h2>
  </div>

  <div class="stat-row">
    <div class="stat"><div class="stat-label">Active issues</div><div class="stat-num">14</div><div class="stat-trend up">▲ 3 since Friday</div></div>
    <div class="stat"><div class="stat-label">Completed / wk</div><div class="stat-num">42</div><div class="stat-trend up">▲ 18% wk-over-wk</div></div>
    <div class="stat"><div class="stat-label">Agents online</div><div class="stat-num">7<span class="stat-of">/ 9</span></div><div class="stat-trend">2 idle, 0 offline</div></div>
    <div class="stat stat-accent"><div class="stat-label">Budget burn</div><div class="stat-num">$3,240</div><div class="stat-trend">of $4,800 monthly cap</div><div class="stat-meter"><div style="width:67%"></div></div></div>
  </div>

  <div class="grid-2">
    <!-- Paste the OLD Dashboard token chart panel here (saved in T3 step 1).
         If the saved markup is unavailable, recreate from /tmp/old-dashboard.html
         or from git: `git show HEAD~3:index.html | sed -n '102,141p'` -->
    <!-- TOKEN CHART PANEL: paste from /tmp/old-dashboard.html (the panel containing chart svg, legend) -->

    <!-- Paste the OLD Dashboard activity feed panel here -->
    <!-- ACTIVITY FEED PANEL: paste from /tmp/old-dashboard.html (the panel containing the <ul class="feed">) -->
  </div>
</section>
```

After inserting, paste the saved old-dashboard panels into the two `<!-- PASTE -->` slots. The two panels are: the token-consumption panel (originally lines ~103-141 of `index.html` before edits) and the live-activity-feed panel (originally lines ~143 to its closing `</div>` before the next `</div>` of grid-2).

- [ ] **Step 2: Append Cockpit CSS**

Append to `styles.css`:

```css
/* ===== Cockpit ===== */
.cockpit-hero {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}
.hero-stat {
  position: relative;
  background: #fafaf6;
  border: 1px solid rgba(26,26,23,0.08);
  border-radius: 8px;
  padding: 20px 22px;
}
.hero-label {
  font-family: 'Geist Mono', monospace;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #7a7a73;
  margin-bottom: 12px;
}
.hero-num {
  font-family: 'Fraunces', serif;
  font-size: 56px;
  font-weight: 400;
  line-height: 1;
  color: #1a1a17;
}
.hero-of {
  font-size: 22px;
  color: #7a7a73;
  margin-left: 4px;
}
.hero-sub { font-size: 12px; color: #7a7a73; margin-top: 4px; }
.hero-trend { margin-top: 10px; font-family: 'Geist Mono', monospace; font-size: 11px; }
.hero-trend.up { color: #2d6a4f; }
.hero-spark { position: absolute; bottom: 16px; right: 16px; width: 100px; height: 24px; opacity: 0.7; }

/* Workflow comparison bars */
.wf-compare { padding: 8px 4px; }
.wf-row {
  display: grid;
  grid-template-columns: 200px 1fr 80px;
  gap: 16px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px dashed rgba(26,26,23,0.08);
}
.wf-row:last-child { border-bottom: none; }
.wf-name { font-size: 13px; font-weight: 500; }
.wf-bars { display: flex; flex-direction: column; gap: 4px; }
.wf-bar {
  height: 16px;
  border-radius: 2px;
  display: flex;
  align-items: center;
  padding-left: 8px;
  color: #f5f1e8;
  font-family: 'Geist Mono', monospace;
  font-size: 10px;
}
.wf-bar-base { background: rgba(26,26,23,0.35); }
.wf-bar-now { background: #c23b22; }
.wf-delta { text-align: right; font-family: 'Geist Mono', monospace; font-weight: 600; color: #2d6a4f; }

/* Cockpit ops separator */
.cockpit-ops-header { margin: 32px 0 16px; padding-top: 24px; border-top: 1px solid rgba(26,26,23,0.12); }
.cockpit-ops-header h2 { font-family: 'Fraunces', serif; font-weight: 400; font-size: 22px; }
```

- [ ] **Step 3: Browser verification**

Open `index.html`, click Cockpit in the sidebar. Confirm:
- Greeting reads "This week, AI gave you back 312 hours."
- 3 hero number cards in a row: 78/100, 312 hrs, 94.2%, all with up-trends
- Workflow comparison shows 4 rows with two bars each (gray baseline + red current)
- Bottlenecks table shows 5 rows
- Below "§ Operations" separator: stat row + token chart panel + activity feed panel (the old Dashboard content, intact)
- Switch to Employee role: clicking Cockpit in sidebar should not work (sidebar item hidden); navigating directly via `localStorage.setItem('multifect:page','cockpit')` and reload should still render the page (it's just sidebar gated, not page gated — that's fine)

- [ ] **Step 4: Commit**

```bash
git add index.html styles.css
git commit -m "feat(cockpit): add admin cockpit page with hero metrics, workflow ROI, ops"
```

---

## Task 5: 企业设置 page (admin only)

**Files:**
- Modify: `index.html` (insert new `<section data-page="settings">` after Cockpit section)
- Modify: `styles.css` (append two-column layout, doc list, diff styles)
- Modify: `app.js` (add doc-switcher, edit/approve/history toggles)

- [ ] **Step 1: Insert Settings page section**

After the Cockpit section's closing `</section>`, insert:

```html
<!-- ========================================================== -->
<!-- 企业设置 — Constraint Files (admin only)                    -->
<!-- ========================================================== -->
<section class="page" data-page="settings">
  <header class="page-head">
    <div>
      <div class="eyebrow">§ Settings · 企业约束文件</div>
      <h1 class="page-title">企业「宪法」<em>— 所有 agent 执行任务前必须 check.</em></h1>
      <div class="page-sub">All changes require admin sign-off. Versions are kept and auditable.</div>
    </div>
    <div class="head-actions">
      <div class="role-switcher">
        <span class="rs-label">View as</span>
        <select class="rs-select" id="role-select-settings">
          <option value="admin" selected>Admin · Mira H.</option>
          <option value="employee">Employee · James R.</option>
        </select>
      </div>
    </div>
  </header>

  <div class="settings-layout">
    <!-- LEFT: doc list -->
    <aside class="settings-rail">
      <div class="rail-head">Documents</div>
      <ul class="doc-list">
        <li class="doc-item active" data-doc="rules">
          <div class="doc-name">rules.md</div>
          <div class="doc-meta">v3 · <span class="pill pill-ok">● live</span></div>
        </li>
        <li class="doc-item" data-doc="arrangements">
          <div class="doc-name">confirmed_arrangements.md</div>
          <div class="doc-meta">v7 · <span class="pill pill-ok">● live</span></div>
        </li>
        <li class="doc-item" data-doc="templates">
          <div class="doc-name">workflow_templates.md</div>
          <div class="doc-meta">v2 · <span class="pill pill-ok">● live</span></div>
        </li>
        <li class="doc-item" data-doc="budget">
          <div class="doc-name">budget_caps.md</div>
          <div class="doc-meta">v5 · <span class="pill pill-warn">⚠ pending sign-off</span></div>
        </li>
      </ul>
    </aside>

    <!-- RIGHT: doc viewer -->
    <section class="settings-pane">
      <!-- rules.md (default) -->
      <div class="doc-view active" data-doc-view="rules">
        <div class="doc-header">
          <div>
            <h2>rules.md <span class="doc-version">v3</span></h2>
            <div class="doc-trail">Live since 2026-03-15 · last edited by Mira Hadley · referenced by 6 agents</div>
          </div>
          <div class="doc-actions">
            <button class="btn btn-ghost" data-doc-action="history">History</button>
            <button class="btn btn-primary" data-doc-action="edit">Edit</button>
          </div>
        </div>
        <div class="doc-body">
<pre>
# Company Rules

## Approvals
- Reimbursements ≤ $500 may be auto-approved by finance-agent.
- Reimbursements > $500 require human CFO review.
- Code merges to `main` require code-reviewer pass + 1 human approver.

## What agents may NOT do
- Send external emails without human review.
- Commit secrets or credentials to any repository.
- Change anyone's compensation, title, or org structure.

## Escalation
- If an agent is unsure, escalate to the workflow's designated human owner.
- All escalations must include: trigger, options considered, and recommended action.
</pre>
        </div>
      </div>

      <!-- confirmed_arrangements.md -->
      <div class="doc-view" data-doc-view="arrangements">
        <div class="doc-header">
          <div>
            <h2>confirmed_arrangements.md <span class="doc-version">v7</span></h2>
            <div class="doc-trail">Live since 2026-04-19 · last edited by Mira Hadley · referenced by 9 agents</div>
          </div>
          <div class="doc-actions">
            <button class="btn btn-ghost" data-doc-action="history">History</button>
            <button class="btn btn-primary" data-doc-action="edit">Edit</button>
          </div>
        </div>
        <div class="doc-body">
<pre>
# Confirmed Arrangements (Q2 2026)

## Team
- Engineering owner: James R.
- Finance owner: Dr. Kahn
- QA owner: Priya M.

## Schedules
- Mira OOO: May 6 — May 13 (delegate: James R.)
- Quarterly review: June 28
- Hiring freeze through end of Q2

## Budgets
- Engineering tooling: $24k Q2
- Marketing: $48k Q2
</pre>
        </div>
      </div>

      <!-- workflow_templates.md -->
      <div class="doc-view" data-doc-view="templates">
        <div class="doc-header">
          <div>
            <h2>workflow_templates.md <span class="doc-version">v2</span></h2>
            <div class="doc-trail">Live since 2026-02-08 · last edited by Dr. Kahn · referenced by 4 workflows</div>
          </div>
          <div class="doc-actions">
            <button class="btn btn-ghost" data-doc-action="history">History</button>
            <button class="btn btn-primary" data-doc-action="edit">Edit</button>
          </div>
        </div>
        <div class="doc-body">
<pre>
# Workflow Templates — system-level constraints

## Reimbursement Approval (template v3)
- Step 1: Submit (human)
- Step 2: Finance review (finance-agent or human Finance)
- Step 3: CFO review (human, if amount > $500)
- Step 4: Disbursement (finance-agent)

## Bug Triage (template v2)
- Step 1: Report (human)
- Step 2: Repro check (qa-spotter)
- Step 3: Severity tag (qa-spotter or human QA)
- Step 4: Engineering routing (human Eng owner)
</pre>
        </div>
      </div>

      <!-- budget_caps.md (pending) -->
      <div class="doc-view" data-doc-view="budget">
        <div class="doc-banner doc-banner-warn">
          ⚠ <b>Pending sign-off.</b> Submitted by Mira Hadley at 09:14 today. Click Approve to promote v5 to live.
        </div>
        <div class="doc-header">
          <div>
            <h2>budget_caps.md <span class="doc-version">v5 (proposed)</span></h2>
            <div class="doc-trail">v4 currently live since 2026-04-01 · diff: +6 / −2 lines · referenced by 3 agents</div>
          </div>
          <div class="doc-actions">
            <button class="btn btn-ghost" data-doc-action="history">History</button>
            <button class="btn btn-primary" data-doc-action="approve">Approve</button>
          </div>
        </div>
        <div class="doc-body">
<pre>
# Budget Caps (v5 proposed)

## Auto-approve thresholds
- finance-agent: ≤ $750 (was $500)        ← changed
- code-reviewer: no spend
- qa-spotter: ≤ $50 for tooling           ← new

## Hard ceilings (require CFO)
- Single line item: $5,000
- Monthly per-team: $25,000

## Token budget per agent (monthly)
- finance-agent: 1.5M tokens
- code-reviewer: 1.0M tokens
- qa-spotter: 750K tokens
</pre>
        </div>
      </div>

      <!-- HISTORY DRAWER (hidden by default; toggled by data-doc-action="history") -->
      <div class="doc-history" id="doc-history" hidden>
        <div class="doc-history-head">
          <h3>Version history</h3>
          <button class="btn btn-ghost" id="doc-history-close">×</button>
        </div>
        <ul class="version-list">
          <li><span class="mono">v5</span> — proposed by Mira · 2026-04-28 09:14 · <span class="diff-badge">+6 / −2</span> · <a class="link">view diff</a></li>
          <li><span class="mono">v4</span> — approved by Mira · 2026-04-01 · <span class="diff-badge">+3 / −1</span> · <a class="link">view diff</a></li>
          <li><span class="mono">v3</span> — approved by Dr. Kahn · 2026-03-12 · <span class="diff-badge">+8 / −4</span> · <a class="link">view diff</a></li>
          <li><span class="mono">v2</span> — approved by Mira · 2026-02-15 · <span class="diff-badge">+2 / 0</span> · <a class="link">view diff</a></li>
          <li><span class="mono">v1</span> — initial · 2026-01-04 · <a class="link">view</a></li>
        </ul>
      </div>
    </section>
  </div>
</section>
```

- [ ] **Step 2: Append Settings CSS**

Append to `styles.css`:

```css
/* ===== 企业设置 ===== */
.settings-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 24px;
  margin-top: 16px;
}
.settings-rail {
  background: #fafaf6;
  border: 1px solid rgba(26,26,23,0.08);
  border-radius: 8px;
  padding: 16px 0;
  height: fit-content;
}
.rail-head {
  padding: 0 16px 12px;
  font-family: 'Geist Mono', monospace;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #7a7a73;
}
.doc-list { list-style: none; margin: 0; padding: 0; }
.doc-item {
  padding: 10px 16px;
  cursor: pointer;
  border-left: 3px solid transparent;
}
.doc-item:hover { background: rgba(26,26,23,0.04); }
.doc-item.active { border-left-color: #c23b22; background: rgba(194,59,34,0.06); }
.doc-name { font-family: 'Geist Mono', monospace; font-size: 13px; font-weight: 500; }
.doc-meta { font-size: 11px; color: #7a7a73; margin-top: 2px; display: flex; align-items: center; gap: 6px; }

.settings-pane {
  background: #fff;
  border: 1px solid rgba(26,26,23,0.08);
  border-radius: 8px;
  padding: 24px 28px;
}
.doc-view { display: none; }
.doc-view.active { display: block; }
.doc-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid rgba(26,26,23,0.08); }
.doc-header h2 { font-family: 'Fraunces', serif; font-weight: 400; font-size: 24px; margin: 0; }
.doc-version { font-family: 'Geist Mono', monospace; font-size: 14px; color: #7a7a73; font-weight: 400; margin-left: 8px; }
.doc-trail { font-size: 12px; color: #7a7a73; margin-top: 4px; }
.doc-actions { display: flex; gap: 8px; }
.doc-body pre { font-family: 'Geist Mono', monospace; font-size: 13px; line-height: 1.6; white-space: pre-wrap; background: #faf8f3; border: 1px solid rgba(26,26,23,0.06); border-radius: 6px; padding: 18px 20px; }
.doc-banner { padding: 12px 16px; border-radius: 6px; margin-bottom: 16px; font-size: 13px; }
.doc-banner-warn { background: rgba(184,147,47,0.12); border: 1px solid rgba(184,147,47,0.3); color: #6b5418; }

.pill { font-family: 'Geist Mono', monospace; font-size: 10px; padding: 2px 6px; border-radius: 3px; }
.pill-ok { background: rgba(45,106,79,0.12); color: #2d6a4f; }
.pill-warn { background: rgba(184,147,47,0.16); color: #6b5418; }

.doc-history { margin-top: 24px; padding-top: 16px; border-top: 1px solid rgba(26,26,23,0.08); }
.doc-history-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.doc-history-head h3 { font-family: 'Fraunces', serif; font-weight: 400; font-size: 18px; margin: 0; }
.version-list { list-style: none; margin: 0; padding: 0; font-family: 'Geist Mono', monospace; font-size: 12px; }
.version-list li { padding: 8px 0; border-bottom: 1px dashed rgba(26,26,23,0.08); }
.diff-badge { background: rgba(26,26,23,0.06); padding: 1px 5px; border-radius: 3px; font-size: 10px; }
```

- [ ] **Step 3: Wire JS for doc switching, history toggle, approve action**

Append to `app.js` inside the IIFE, before `})();`:

```javascript
// ===== Settings page interactions =====
document.querySelectorAll('.doc-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.doc-item').forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    document.querySelectorAll('.doc-view').forEach(v => v.classList.remove('active'));
    const target = document.querySelector('.doc-view[data-doc-view="' + item.dataset.doc + '"]');
    if (target) target.classList.add('active');
    const hist = document.getElementById('doc-history');
    if (hist) hist.hidden = true;
  });
});
document.addEventListener('click', (e) => {
  const action = e.target.dataset && e.target.dataset.docAction;
  if (!action) return;
  if (action === 'history') {
    const hist = document.getElementById('doc-history');
    if (hist) hist.hidden = !hist.hidden;
  } else if (action === 'approve') {
    // mock: flip pending → live
    const view = e.target.closest('.doc-view');
    if (view) {
      const banner = view.querySelector('.doc-banner');
      if (banner) banner.remove();
      const version = view.querySelector('.doc-version');
      if (version) version.textContent = version.textContent.replace(' (proposed)', ' (live)');
      e.target.replaceWith(Object.assign(document.createElement('span'), { className: 'pill pill-ok', textContent: '● Approved · live' }));
    }
    // also flip the rail pill
    const railItem = document.querySelector('.doc-item[data-doc="budget"] .pill');
    if (railItem) { railItem.className = 'pill pill-ok'; railItem.textContent = '● live'; }
  } else if (action === 'edit') {
    const view = e.target.closest('.doc-view');
    const body = view && view.querySelector('.doc-body pre');
    if (!body) return;
    const text = body.textContent;
    const ta = document.createElement('textarea');
    ta.className = 'doc-editor';
    ta.value = text;
    body.replaceWith(ta);
    e.target.textContent = 'Submit for sign-off';
    e.target.dataset.docAction = 'submit';
  } else if (action === 'submit') {
    // mock: revert editor to text + add pending banner
    const view = e.target.closest('.doc-view');
    const ta = view && view.querySelector('.doc-editor');
    if (ta) {
      const pre = document.createElement('pre');
      pre.textContent = ta.value;
      ta.replaceWith(pre);
    }
    if (!view.querySelector('.doc-banner')) {
      const b = document.createElement('div');
      b.className = 'doc-banner doc-banner-warn';
      b.innerHTML = '⚠ <b>Pending sign-off.</b> Submitted just now.';
      view.insertBefore(b, view.firstChild);
    }
    e.target.textContent = 'Edit';
    e.target.dataset.docAction = 'edit';
  }
});
const histClose = document.getElementById('doc-history-close');
if (histClose) histClose.addEventListener('click', () => {
  const h = document.getElementById('doc-history');
  if (h) h.hidden = true;
});
```

Also append `.doc-editor` styles to `styles.css`:

```css
.doc-editor { width: 100%; min-height: 320px; font-family: 'Geist Mono', monospace; font-size: 13px; line-height: 1.6; padding: 18px 20px; border: 1px solid rgba(194,59,34,0.4); border-radius: 6px; background: #fffdf7; }
```

- [ ] **Step 4: Browser verification**

Open `index.html`, click 企业设置 in sidebar (admin role). Confirm:
- 4 docs in left rail; rules.md selected by default
- Right pane shows rules.md content with Edit + History buttons
- Click confirmed_arrangements.md → right pane swaps content; rail highlight moves
- Click budget_caps.md → shows yellow "Pending sign-off" banner + Approve button
- Click Approve on budget_caps.md → banner disappears, button becomes "● Approved · live", rail pill becomes green "● live"
- Click rules.md > Edit → body becomes a textarea; button becomes "Submit for sign-off"
- Click Submit for sign-off → textarea reverts to pre, pending banner appears
- Click History on any doc → version list drawer appears at bottom; close button hides it
- Switch to Employee role: 企业设置 sidebar item disappears

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css app.js
git commit -m "feat(settings): add 企业设置 page with 4 docs, sign-off flow, history"
```

---

## Task 6: My AI page (both roles)

**Files:**
- Modify: `index.html` (insert new `<section data-page="my-ai">` after Settings)
- Modify: `styles.css` (append my-ai layout)
- Modify: `app.js` (tab switching)

Layout = left chat pane + right tabbed area (Persona / Rules / Audit). T3 scope.

- [ ] **Step 1: Insert My AI page section**

After the Settings section's `</section>`, insert:

```html
<!-- ========================================================== -->
<!-- MY AI                                                       -->
<!-- ========================================================== -->
<section class="page page-myai" data-page="my-ai">
  <header class="page-head">
    <div>
      <div class="eyebrow">§ My AI · Personal twin</div>
      <h1 class="page-title"><em>Mira AI</em> — your digital twin</h1>
      <div class="page-sub">Trained on your chat history, decisions, and preferences. You have full control.</div>
    </div>
    <div class="head-actions">
      <div class="role-switcher">
        <span class="rs-label">View as</span>
        <select class="rs-select" id="role-select-myai">
          <option value="admin" selected>Admin · Mira H.</option>
          <option value="employee">Employee · James R.</option>
        </select>
      </div>
    </div>
  </header>

  <div class="myai-layout">
    <!-- LEFT: chat -->
    <div class="myai-chat">
      <div class="chat-banner">
        <div class="avatar avatar-sm" style="background:#1a1a17;color:#f5f1e8;position:relative">M<span class="ai-badge">AI</span></div>
        <div>
          <b>Mira AI</b> · 完整权限 — 你与自己的 AI 分身对话, 有完整 read/write 访问.
        </div>
      </div>
      <div class="chat-stream">
        <div class="msg msg-ai">
          <div class="msg-actor">Mira AI</div>
          <div class="msg-body">早上好 Mira. 你这周还有 3 个待批的 reimbursement, 都在 $500 以下, 我可以按规则代你批吗?</div>
        </div>
        <div class="msg msg-me">
          <div class="msg-actor">You</div>
          <div class="msg-body">先批 RMB-041 和 042. RMB-043 等我看一下.</div>
        </div>
        <div class="msg msg-ai">
          <div class="msg-actor">Mira AI</div>
          <div class="msg-body">好. 已批 RMB-041 ($82) 和 RMB-042 ($312). RMB-043 ($1,140) 已留在你的 queue, 它超过 $500 ceiling, 按现行规则需要 CFO 审, 我会在你 review 后 route.</div>
        </div>
      </div>
      <div class="chat-input">
        <textarea placeholder="跟你的 AI 说话..."></textarea>
        <button class="btn btn-primary">Send</button>
      </div>
    </div>

    <!-- RIGHT: tabbed sections -->
    <div class="myai-side">
      <div class="myai-tabs">
        <button class="myai-tab on" data-myai-tab="persona">Persona</button>
        <button class="myai-tab" data-myai-tab="rules">Delegation</button>
        <button class="myai-tab" data-myai-tab="audit">Audit Log</button>
      </div>

      <div class="myai-panel active" data-myai-panel="persona">
        <div class="panel-controls">
          <input class="myai-search" placeholder="search what your twin knows..." />
          <div class="seg sm"><button class="on">All</button><button>事实</button><button>偏好</button><button>决策风格</button></div>
        </div>
        <ul class="persona-list">
          <li class="persona-card">
            <div class="persona-meta"><span class="persona-tag">决策风格</span><span class="persona-conf">conf: 0.92</span></div>
            <div class="persona-text">倾向于让 finance-agent 处理 small reimbursements 自己只 review > $500.</div>
            <div class="persona-source">from 14 chats with finance-agent · last 30 days</div>
            <div class="persona-acts"><a class="link">Edit</a> · <a class="link">Pin</a> · <a class="link link-warn">Delete</a></div>
          </li>
          <li class="persona-card">
            <div class="persona-meta"><span class="persona-tag">偏好</span><span class="persona-conf">conf: 0.88</span></div>
            <div class="persona-text">不喜欢 Friday 4pm 之后开会, 倾向 async update.</div>
            <div class="persona-source">from calendar + slack patterns</div>
            <div class="persona-acts"><a class="link">Edit</a> · <a class="link">Pin</a> · <a class="link link-warn">Delete</a></div>
          </li>
          <li class="persona-card">
            <div class="persona-meta"><span class="persona-tag">事实</span><span class="persona-conf">conf: 1.00</span></div>
            <div class="persona-text">OOO May 6 – May 13. 代理人 James R.</div>
            <div class="persona-source">from confirmed_arrangements.md</div>
            <div class="persona-acts"><a class="link">Edit</a> · <a class="link">Pin</a> · <a class="link link-warn">Delete</a></div>
          </li>
          <li class="persona-card">
            <div class="persona-meta"><span class="persona-tag">决策风格</span><span class="persona-conf">conf: 0.79</span></div>
            <div class="persona-text">Bug triage 更看重 reproducibility 而非 severity claim, 没有 Safari/Firefox repro 通常 send back.</div>
            <div class="persona-source">from 8 historical rejections in Bug Triage</div>
            <div class="persona-acts"><a class="link">Edit</a> · <a class="link">Pin</a> · <a class="link link-warn">Delete</a></div>
          </li>
          <li class="persona-card">
            <div class="persona-meta"><span class="persona-tag">偏好</span><span class="persona-conf">conf: 0.81</span></div>
            <div class="persona-text">回复 customer support escalation 倾向使用 "我们" 而非 "公司" / "team", 语气偏温度.</div>
            <div class="persona-source">from outbound message style analysis</div>
            <div class="persona-acts"><a class="link">Edit</a> · <a class="link">Pin</a> · <a class="link link-warn">Delete</a></div>
          </li>
          <li class="persona-card">
            <div class="persona-meta"><span class="persona-tag">习惯</span><span class="persona-conf">conf: 0.74</span></div>
            <div class="persona-text">早上 8:30–10:00 是 review window, 这段时间不主动 ping.</div>
            <div class="persona-source">from response time patterns</div>
            <div class="persona-acts"><a class="link">Edit</a> · <a class="link">Pin</a> · <a class="link link-warn">Delete</a></div>
          </li>
        </ul>
      </div>

      <div class="myai-panel" data-myai-panel="rules">
        <div class="panel-controls"><button class="btn btn-primary">+ New Rule</button></div>
        <ul class="rule-list">
          <li class="rule-card">
            <div class="rule-head">
              <b>Auto-approve small reimbursements</b>
              <span class="pill pill-ok">● Active</span>
            </div>
            <div class="rule-body">
              <div><span class="rule-key">When:</span> reimbursement &lt; $500 AND submitter is direct report</div>
              <div><span class="rule-key">Then:</span> auto-approve</div>
              <div><span class="rule-key">Scope:</span> always</div>
            </div>
            <div class="rule-foot"><a class="link">Edit</a> · <a class="link">Pause</a> · <a class="link link-warn">Delete</a></div>
          </li>
          <li class="rule-card">
            <div class="rule-head">
              <b>OOO delegation to James</b>
              <span class="pill pill-ok">● Active</span>
            </div>
            <div class="rule-body">
              <div><span class="rule-key">When:</span> I am OOO AND requires my action AND not "compensation"</div>
              <div><span class="rule-key">Then:</span> route to James R. with summary</div>
              <div><span class="rule-key">Scope:</span> May 6 – May 13, 2026</div>
            </div>
            <div class="rule-foot"><a class="link">Edit</a> · <a class="link">Pause</a> · <a class="link link-warn">Delete</a></div>
          </li>
          <li class="rule-card">
            <div class="rule-head">
              <b>Reject bug reports without repro</b>
              <span class="pill pill-ok">● Active</span>
            </div>
            <div class="rule-body">
              <div><span class="rule-key">When:</span> bug report missing reproduction steps OR no env info</div>
              <div><span class="rule-key">Then:</span> send back with templated request for missing info</div>
              <div><span class="rule-key">Scope:</span> always</div>
            </div>
            <div class="rule-foot"><a class="link">Edit</a> · <a class="link">Pause</a> · <a class="link link-warn">Delete</a></div>
          </li>
        </ul>
      </div>

      <div class="myai-panel" data-myai-panel="audit">
        <div class="panel-controls">
          <div class="seg sm"><button class="on">All</button><button>Approved</button><button>Rejected</button><button>Replied</button><button>Escalated</button></div>
        </div>
        <ul class="audit-list">
          <li><span class="mono">09:11</span> · <b>Approved</b> RMB-042 ($312) — rule "auto-approve &lt; $500"</li>
          <li><span class="mono">08:54</span> · <b>Replied</b> to slack DM from Priya about QA capacity — "James will follow up"</li>
          <li><span class="mono">08:22</span> · <b>Escalated</b> RMB-041 ($621) — rule "&gt; $500 → CFO route"</li>
          <li><span class="mono">07:48</span> · <b>Approved</b> RMB-040 ($88) — rule "auto-approve &lt; $500"</li>
          <li><span class="mono">Yesterday 17:40</span> · <b>Sent back</b> BUG-0118 — rule "missing repro steps"</li>
          <li><span class="mono">Yesterday 14:01</span> · <b>Replied</b> to Dr. Kahn about Q2 hiring freeze — drew from confirmed_arrangements.md</li>
          <li><span class="mono">Yesterday 11:32</span> · <b>Approved</b> RMB-039 ($410) — rule "auto-approve &lt; $500"</li>
          <li><span class="mono">Yesterday 09:08</span> · <b>Escalated</b> code merge to main missing 2nd reviewer — rule from rules.md</li>
        </ul>
      </div>
    </div>
  </div>
</section>
```

- [ ] **Step 2: Append My AI CSS**

Append to `styles.css`:

```css
/* ===== My AI ===== */
.myai-layout { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 24px; margin-top: 16px; }
.myai-chat { background: #fafaf6; border: 1px solid rgba(26,26,23,0.08); border-radius: 8px; display: flex; flex-direction: column; min-height: 540px; }
.chat-banner { display: flex; align-items: center; gap: 10px; padding: 12px 16px; background: rgba(194,59,34,0.06); border-bottom: 1px solid rgba(26,26,23,0.08); font-size: 13px; }
.chat-stream { flex: 1; padding: 18px; display: flex; flex-direction: column; gap: 14px; overflow-y: auto; }
.msg { max-width: 80%; padding: 10px 14px; border-radius: 8px; font-size: 13.5px; line-height: 1.5; }
.msg-ai { background: #fff; border: 1px solid rgba(26,26,23,0.08); align-self: flex-start; }
.msg-me { background: #1a1a17; color: #f5f1e8; align-self: flex-end; }
.msg-actor { font-family: 'Geist Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; opacity: 0.7; margin-bottom: 4px; }
.chat-input { display: flex; gap: 8px; padding: 12px; border-top: 1px solid rgba(26,26,23,0.08); background: #fff; }
.chat-input textarea { flex: 1; resize: none; min-height: 56px; font-family: 'Geist', sans-serif; font-size: 13px; border: 1px solid rgba(26,26,23,0.12); border-radius: 6px; padding: 10px 12px; }

.myai-side { background: #fff; border: 1px solid rgba(26,26,23,0.08); border-radius: 8px; }
.myai-tabs { display: flex; border-bottom: 1px solid rgba(26,26,23,0.08); }
.myai-tab { flex: 1; padding: 12px 8px; border: none; background: transparent; font-family: 'Geist Mono', monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #7a7a73; cursor: pointer; border-bottom: 2px solid transparent; }
.myai-tab.on { color: #1a1a17; border-bottom-color: #c23b22; }
.myai-panel { display: none; padding: 16px; }
.myai-panel.active { display: block; }
.myai-search { width: 100%; padding: 8px 10px; border: 1px solid rgba(26,26,23,0.12); border-radius: 4px; font-size: 12px; margin-bottom: 8px; font-family: 'Geist', sans-serif; }
.persona-list, .rule-list, .audit-list { list-style: none; margin: 0; padding: 0; }
.persona-card { padding: 12px 0; border-bottom: 1px dashed rgba(26,26,23,0.08); }
.persona-meta { display: flex; gap: 8px; align-items: center; margin-bottom: 4px; }
.persona-tag { font-family: 'Geist Mono', monospace; font-size: 10px; padding: 1px 5px; background: rgba(26,26,23,0.08); border-radius: 3px; text-transform: uppercase; letter-spacing: 0.04em; }
.persona-conf { font-family: 'Geist Mono', monospace; font-size: 10px; color: #7a7a73; }
.persona-text { font-size: 13px; line-height: 1.5; margin: 4px 0; }
.persona-source { font-size: 11px; color: #7a7a73; font-style: italic; }
.persona-acts { font-size: 11px; margin-top: 4px; }
.link-warn { color: #c23b22; }

.rule-card { padding: 12px 14px; border: 1px solid rgba(26,26,23,0.08); border-radius: 6px; margin-bottom: 10px; }
.rule-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.rule-body { font-size: 12.5px; line-height: 1.6; color: #3a3a35; }
.rule-key { font-family: 'Geist Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: #7a7a73; margin-right: 4px; }
.rule-foot { margin-top: 8px; font-size: 11px; }

.audit-list li { padding: 8px 0; border-bottom: 1px dashed rgba(26,26,23,0.08); font-size: 13px; }
.audit-list .mono { color: #7a7a73; margin-right: 6px; }
```

- [ ] **Step 3: Wire tab switching in app.js**

Append inside the IIFE:

```javascript
// ===== My AI tabs =====
document.querySelectorAll('.myai-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const tabs = tab.parentElement;
    tabs.querySelectorAll('.myai-tab').forEach(t => t.classList.remove('on'));
    tab.classList.add('on');
    const root = tab.closest('.myai-side');
    root.querySelectorAll('.myai-panel').forEach(p => p.classList.remove('active'));
    const panel = root.querySelector('.myai-panel[data-myai-panel="' + tab.dataset.myaiTab + '"]');
    if (panel) panel.classList.add('active');
  });
});
```

- [ ] **Step 4: Browser verification**

Open `index.html`, click My AI in sidebar. Confirm:
- Left: chat with Mira AI (red AI badge on avatar in banner)
- Mock 3 chat messages (mira AI greeting, user reply, twin response)
- Right tabs: Persona (default), Delegation, Audit Log
- Persona panel shows 6 cards with tag + confidence + source + Edit/Pin/Delete
- Click Delegation tab → shows 3 rule cards
- Click Audit Log tab → shows 8 audit entries with timestamps and actions
- Switch to Employee role: page still works (My AI shown in MY for both)

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css app.js
git commit -m "feat(my-ai): add personal twin page (chat + persona + delegation + audit)"
```

---

## Task 7: People page (both roles)

**Files:**
- Modify: `index.html` (insert new `<section data-page="people">` after My AI section)
- Modify: `styles.css` (append people grid styles)

- [ ] **Step 1: Insert People page section**

After My AI section's `</section>`:

```html
<!-- ========================================================== -->
<!-- PEOPLE                                                      -->
<!-- ========================================================== -->
<section class="page" data-page="people">
  <header class="page-head">
    <div>
      <div class="eyebrow">§ People · 团队 + AI 分身</div>
      <h1 class="page-title">Your <em>colleagues</em> and their AI twins</h1>
      <div class="page-sub">Chat with anyone. Chat with their twin to query (read-only).</div>
    </div>
    <div class="head-actions">
      <div class="role-switcher">
        <span class="rs-label">View as</span>
        <select class="rs-select" id="role-select-people">
          <option value="admin" selected>Admin · Mira H.</option>
          <option value="employee">Employee · James R.</option>
        </select>
      </div>
    </div>
  </header>

  <div class="people-controls">
    <input class="people-search" placeholder="search by name, role, team..." />
    <div class="seg sm"><button class="on">All</button><button>Engineering</button><button>Finance</button><button>Ops</button><button>QA</button></div>
  </div>

  <div class="people-grid">
    <article class="person-card person-self">
      <div class="person-head">
        <div class="avatar avatar-lg" style="background:#1a1a17;color:#f5f1e8">M</div>
        <div>
          <div class="person-name">Mira Hadley <span class="person-self-tag">YOU</span></div>
          <div class="person-role">Workspace Admin · Operations</div>
        </div>
      </div>
      <div class="person-twin">
        <span class="pill pill-ok">● Twin online</span>
        <span class="twin-meta">Trained 92% · refreshed 2 days ago</span>
      </div>
      <div class="person-acts">
        <button class="btn btn-ghost" disabled>Chat with Mira</button>
        <button class="btn btn-primary" data-page="my-ai">→ My AI</button>
      </div>
    </article>

    <article class="person-card">
      <div class="person-head">
        <div class="avatar avatar-lg" style="background:#c23b22;color:#f5f1e8">J</div>
        <div>
          <div class="person-name">James R.</div>
          <div class="person-role">Engineering Lead</div>
        </div>
      </div>
      <div class="person-twin">
        <span class="pill pill-ok">● Twin online</span>
        <span class="twin-meta">Trained 87% · refreshed today</span>
      </div>
      <div class="person-acts">
        <button class="btn btn-ghost">Chat with James</button>
        <button class="btn btn-primary" data-page="agent-chat">Chat with James AI</button>
      </div>
    </article>

    <article class="person-card">
      <div class="person-head">
        <div class="avatar avatar-lg" style="background:#b8932f;color:#1a1a17">DK</div>
        <div>
          <div class="person-name">Dr. Kahn</div>
          <div class="person-role">CFO · Finance</div>
        </div>
      </div>
      <div class="person-twin">
        <span class="pill pill-ok">● Twin online</span>
        <span class="twin-meta">Trained 81% · refreshed 5 days ago</span>
      </div>
      <div class="person-acts">
        <button class="btn btn-ghost">Chat with Dr. Kahn</button>
        <button class="btn btn-primary" data-page="agent-chat">Chat with Dr. Kahn AI</button>
      </div>
    </article>

    <article class="person-card">
      <div class="person-head">
        <div class="avatar avatar-lg" style="background:#2d6a4f;color:#f5f1e8">PM</div>
        <div>
          <div class="person-name">Priya M.</div>
          <div class="person-role">QA Lead</div>
        </div>
      </div>
      <div class="person-twin">
        <span class="pill pill-ok">● Twin online</span>
        <span class="twin-meta">Trained 76% · refreshed today</span>
      </div>
      <div class="person-acts">
        <button class="btn btn-ghost">Chat with Priya</button>
        <button class="btn btn-primary" data-page="agent-chat">Chat with Priya AI</button>
      </div>
    </article>

    <article class="person-card">
      <div class="person-head">
        <div class="avatar avatar-lg" style="background:#3b5a82;color:#f5f1e8">AL</div>
        <div>
          <div class="person-name">Alex L.</div>
          <div class="person-role">Eng — Backend</div>
        </div>
      </div>
      <div class="person-twin">
        <span class="pill pill-warn">○ Twin offline</span>
        <span class="twin-meta">Last refresh 12 days ago</span>
      </div>
      <div class="person-acts">
        <button class="btn btn-ghost">Chat with Alex</button>
        <button class="btn btn-ghost" disabled>Twin offline</button>
      </div>
    </article>

    <article class="person-card">
      <div class="person-head">
        <div class="avatar avatar-lg" style="background:#7a4a82;color:#f5f1e8">RK</div>
        <div>
          <div class="person-name">Rina K.</div>
          <div class="person-role">Eng — Frontend</div>
        </div>
      </div>
      <div class="person-twin">
        <span class="pill pill-ok">● Twin online</span>
        <span class="twin-meta">Trained 84% · refreshed 1 day ago</span>
      </div>
      <div class="person-acts">
        <button class="btn btn-ghost">Chat with Rina</button>
        <button class="btn btn-primary" data-page="agent-chat">Chat with Rina AI</button>
      </div>
    </article>

    <article class="person-card">
      <div class="person-head">
        <div class="avatar avatar-lg" style="background:#5a5a55;color:#f5f1e8">SM</div>
        <div>
          <div class="person-name">Sam M.</div>
          <div class="person-role">Customer Support</div>
        </div>
      </div>
      <div class="person-twin">
        <span class="pill pill-muted">— Twin not enabled</span>
        <span class="twin-meta">Sam hasn't activated their twin</span>
      </div>
      <div class="person-acts">
        <button class="btn btn-ghost">Chat with Sam</button>
        <button class="btn btn-ghost" disabled>No twin</button>
      </div>
    </article>

    <article class="person-card">
      <div class="person-head">
        <div class="avatar avatar-lg" style="background:#a23b22;color:#f5f1e8">TN</div>
        <div>
          <div class="person-name">Tara N.</div>
          <div class="person-role">PM · Product</div>
        </div>
      </div>
      <div class="person-twin">
        <span class="pill pill-ok">● Twin online</span>
        <span class="twin-meta">Trained 79% · refreshed 3 days ago</span>
      </div>
      <div class="person-acts">
        <button class="btn btn-ghost">Chat with Tara</button>
        <button class="btn btn-primary" data-page="agent-chat">Chat with Tara AI</button>
      </div>
    </article>
  </div>
</section>
```

- [ ] **Step 2: Append People CSS**

Append to `styles.css`:

```css
/* ===== People ===== */
.people-controls { display: flex; align-items: center; gap: 16px; margin: 16px 0 24px; }
.people-search { flex: 1; max-width: 400px; padding: 8px 12px; border: 1px solid rgba(26,26,23,0.12); border-radius: 6px; font-family: 'Geist', sans-serif; font-size: 13px; }
.people-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
.person-card { background: #fff; border: 1px solid rgba(26,26,23,0.08); border-radius: 8px; padding: 18px; display: flex; flex-direction: column; gap: 14px; }
.person-self { background: #fafaf6; border-color: rgba(194,59,34,0.2); }
.person-head { display: flex; gap: 12px; align-items: center; }
.avatar-lg { width: 44px; height: 44px; font-size: 16px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 600; }
.person-name { font-weight: 600; font-size: 15px; }
.person-self-tag { font-family: 'Geist Mono', monospace; font-size: 9px; padding: 1px 5px; background: #c23b22; color: #f5f1e8; border-radius: 3px; margin-left: 6px; vertical-align: middle; }
.person-role { font-size: 12px; color: #7a7a73; }
.person-twin { display: flex; flex-direction: column; gap: 4px; padding: 8px 0; border-top: 1px dashed rgba(26,26,23,0.08); border-bottom: 1px dashed rgba(26,26,23,0.08); }
.twin-meta { font-size: 11px; color: #7a7a73; font-family: 'Geist Mono', monospace; }
.pill-muted { background: rgba(26,26,23,0.06); color: #7a7a73; }
.person-acts { display: flex; gap: 8px; }
.person-acts .btn { flex: 1; font-size: 12px; padding: 6px 8px; }
```

- [ ] **Step 3: Browser verification**

Open `index.html`, click People in sidebar. Confirm:
- 8 person cards in a responsive grid
- Mira card highlighted as "YOU" with "→ My AI" button (chat-with-mira disabled)
- Most others show online twin pill + "Chat with X AI" button (navigates to agent-chat for now — T8 will add a banner there)
- Alex shows offline twin (Twin offline button disabled)
- Sam shows "Twin not enabled" pill
- People page works in both admin and employee roles

- [ ] **Step 4: Commit**

```bash
git add index.html styles.css
git commit -m "feat(people): add People page with grid of colleagues + twin status"
```

---

## Task 8: Twin identity in feeds, audit, agent-chat

**Files:**
- Modify: `index.html` (Cockpit activity feed: add twin entries; agent-chat: add read-only-twin banner state)
- Modify: `styles.css` (read-only banner style)

The activity feed in Cockpit (originally pasted from old Dashboard) needs at least one "Mira AI" entry to demo the twin actor convention. The agent-chat page needs a banner mode for "read-only twin chat" that's shown when arriving from People > "Chat with X AI".

- [ ] **Step 1: Add twin entries to Cockpit activity feed**

In the Cockpit section's activity feed `<ul class="feed">`, add these `<li>` entries near the top:

```html
<li>
  <div class="feed-time mono">09:11:42</div>
  <div class="feed-actor"><div class="avatar" style="background:#1a1a17;color:#f5f1e8;position:relative">M<span class="ai-badge">AI</span></div></div>
  <div class="feed-body">
    <b>Mira AI</b> approved <a class="link">RMB-042 — "Q1 client dinner"</a> at <em>Finance Review</em>
    <div class="feed-meta">amount $312 · rule: <span class="mono">auto-approve &lt; $500</span></div>
  </div>
</li>
<li>
  <div class="feed-time mono">08:44:21</div>
  <div class="feed-actor"><div class="avatar" style="background:#c23b22;color:#f5f1e8;position:relative">J<span class="ai-badge">AI</span></div></div>
  <div class="feed-body">
    <b>James AI</b> sent back <a class="link">BUG-0118 — "Slack OAuth flow stalls"</a>
    <div class="feed-meta">rule: <span class="mono">missing repro steps</span></div>
  </div>
</li>
```

(Replace the existing `09:11` finance-agent entry with the Mira AI one above; keep the rest of the feed.)

- [ ] **Step 2: Add read-only banner state to agent-chat page**

Find the `<section class="page page-chat" data-page="agent-chat">` block in `index.html` (around line 1617). At the very top of the section's content (right after the header crumb area), insert:

```html
<div class="chat-banner chat-banner-readonly" data-twin-readonly hidden>
  <div class="avatar avatar-sm" style="background:#1a1a17;color:#f5f1e8;position:relative">M<span class="ai-badge">AI</span></div>
  <div>
    <b>只读模式</b> — 你正在与 <span class="twin-target-name">Mira</span> 的 AI 分身对话. 你的提问只用于查询信息, 不会触发任何操作. <a class="link" data-page="people">← Back to People</a>
  </div>
</div>
```

Place this immediately AFTER any existing crumb / page-head element inside the agent-chat section, before the chat content.

- [ ] **Step 3: Append banner CSS + wire show/hide via app.js**

Append to `styles.css`:

```css
.chat-banner-readonly { background: rgba(184,147,47,0.12); border: 1px solid rgba(184,147,47,0.3); margin: 8px 0 16px; padding: 10px 14px; border-radius: 6px; font-size: 13px; }
.chat-banner-readonly .twin-target-name { font-weight: 600; }
```

In `app.js`, the People-page "Chat with X AI" buttons currently navigate via `data-page="agent-chat"`. We need to flag the navigation as a "twin chat" so the banner shows. Modify the people-card buttons to set a localStorage flag, then have the page-show logic toggle the banner.

In `index.html`, change every `<button class="btn btn-primary" data-page="agent-chat">Chat with X AI</button>` button on the People page to also have a `data-twin="X"` attribute, e.g.:

```html
<button class="btn btn-primary" data-page="agent-chat" data-twin="James">Chat with James AI</button>
```

Then in `app.js`, append:

```javascript
// ===== People → twin read-only chat banner wiring =====
document.querySelectorAll('.person-card [data-twin]').forEach(btn => {
  btn.addEventListener('click', () => {
    try { localStorage.setItem('multifect:twin-target', btn.dataset.twin); } catch (e) {}
  });
});
function refreshTwinBanner() {
  const banner = document.querySelector('[data-twin-readonly]');
  if (!banner) return;
  const onChatPage = document.querySelector('.page[data-page="agent-chat"]').classList.contains('active');
  let target = null;
  try { target = localStorage.getItem('multifect:twin-target'); } catch (e) {}
  if (onChatPage && target) {
    banner.hidden = false;
    const nameEl = banner.querySelector('.twin-target-name');
    if (nameEl) nameEl.textContent = target;
  } else {
    banner.hidden = true;
  }
}
// hook into existing show() — wrap nav clicks
document.querySelectorAll('.nav-item, [data-page]').forEach(el => {
  el.addEventListener('click', () => {
    // if navigating away from agent-chat to anything else, clear target
    if (el.dataset.page !== 'agent-chat') {
      try { localStorage.removeItem('multifect:twin-target'); } catch (e) {}
    }
    setTimeout(refreshTwinBanner, 0);
  });
});
refreshTwinBanner();
```

- [ ] **Step 4: Browser verification**

Open `index.html`. Confirm:
- Cockpit activity feed shows "Mira AI approved..." with Mira avatar + "AI" red badge
- Cockpit activity feed shows "James AI sent back..." with James avatar + AI badge
- Navigate to People → click "Chat with James AI" → land on agent-chat with yellow banner "只读模式 — 你正在与 James 的 AI 分身对话"
- Click any other sidebar item → return to agent-chat directly (e.g., from Demo Pages) → banner is hidden
- Banner correctly substitutes the name ("Chat with Dr. Kahn AI" → banner says "Dr. Kahn")

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css app.js
git commit -m "feat(twin): add twin identity in feed + read-only chat banner"
```

---

## Task 9: Agent Detail — add 受以下约束 module

**Files:**
- Modify: `index.html` (the `<section data-page="agent-detail">` block around line 1486)

- [ ] **Step 1: Locate insertion point**

Open `index.html`, find `<section class="page" data-page="agent-detail">` (line 1486). Within this section, locate where the agent's system prompt block ends and where tools/capabilities begin. Insert the new module BETWEEN them.

Concretely, search inside the agent-detail section for the end of the system-prompt panel (a `</div>` after a `<pre>` or similar text block) — insert AFTER it, before any panel labeled tools/capabilities.

- [ ] **Step 2: Insert constraint module**

Insert this block at the chosen location:

```html
<!-- 受以下约束 module -->
<div class="panel panel-constraint">
  <div class="panel-head">
    <div>
      <div class="eyebrow">§ 受以下约束</div>
      <h3>本 agent 在执行任务前必须 check 以下企业约束文件</h3>
    </div>
  </div>
  <ul class="constraint-list">
    <li>
      <div class="constraint-name"><span class="mono">rules.md</span> @ v3</div>
      <div class="constraint-meta">live since 2026-03-15</div>
      <a class="link link-arrow" data-page="settings">→ open</a>
    </li>
    <li>
      <div class="constraint-name"><span class="mono">budget_caps.md</span> @ v4 <span class="pill pill-warn">⚠ v5 pending</span></div>
      <div class="constraint-meta">live since 2026-04-01</div>
      <a class="link link-arrow" data-page="settings">→ open</a>
    </li>
    <li>
      <div class="constraint-name"><span class="mono">confirmed_arrangements.md</span> @ v7</div>
      <div class="constraint-meta">live since 2026-04-19</div>
      <a class="link link-arrow" data-page="settings">→ open</a>
    </li>
  </ul>
  <div class="constraint-foot">
    These docs are managed in <a class="link" data-page="settings">企业设置</a>. Changes require admin sign-off.
  </div>
</div>
```

- [ ] **Step 3: Append constraint CSS**

Append to `styles.css`:

```css
/* ===== Agent Detail — constraint module ===== */
.panel-constraint { border-color: rgba(194,59,34,0.2); background: rgba(194,59,34,0.03); }
.constraint-list { list-style: none; margin: 0; padding: 8px 4px; }
.constraint-list li { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 16px; padding: 10px 0; border-bottom: 1px dashed rgba(26,26,23,0.08); }
.constraint-list li:last-child { border-bottom: none; }
.constraint-name { font-size: 13.5px; }
.constraint-meta { font-size: 11px; color: #7a7a73; font-family: 'Geist Mono', monospace; }
.constraint-foot { padding-top: 12px; margin-top: 8px; border-top: 1px dashed rgba(26,26,23,0.08); font-size: 12px; color: #7a7a73; }
```

- [ ] **Step 4: Browser verification**

Open `index.html`, navigate to Agents → click any agent's Edit button → land on Agent Detail. Confirm:
- New "受以下约束" panel appears between system prompt and tools/capabilities
- Lists 3 constraint docs with versions
- "→ open" links navigate to 企业设置 page
- "企业设置" link in foot also navigates correctly

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css
git commit -m "feat(agent-detail): add 受以下约束 constraint references module"
```

---

## Task 10: Agents page — confirm 数字员工-only + scope Edit for employee

**Files:**
- Modify: `index.html` (the `<section data-page="agents">` around line 1352, just the Edit buttons)
- Modify: `styles.css` (CSS to hide Edit button for employee role)

- [ ] **Step 1: Add data-role-only to Edit buttons on agent cards**

In the Agents section, find every `[data-action="edit"]` button on agent cards (the cards in `.ac-actions`). Add `data-role-only="admin"` to each:

```html
<!-- before -->
<button class="ac-btn" data-action="edit">Edit</button>
<!-- after -->
<button class="ac-btn" data-action="edit" data-role-only="admin">Edit</button>
```

This causes the existing CSS rule from T1 (`body.role-employee [data-role-only="admin"] { display: none; }`) to hide the Edit buttons in employee mode, leaving only the Chat button.

Also locate any `agent-empty` "+" card (used to hire/create new agents) and add `data-role-only="admin"` to it.

- [ ] **Step 2: Update agent-card subtitle text where needed**

Quick copy pass: in the Agents page, ensure no card descriptions say "AI 分身" or "twin" (the Agents page is 数字员工 only). If any do, rename to clarify "数字员工" / "Digital worker".

- [ ] **Step 3: Browser verification**

Open `index.html`, navigate to Agents in admin role. Confirm:
- Each agent card shows both Edit and Chat buttons
- "+ Hire" / empty card visible
- Switch to Employee role: Edit buttons disappear from each card; only Chat button remains
- Empty/hire card disappears for employee
- Card copy never confuses "数字员工" with "分身"

- [ ] **Step 4: Commit**

```bash
git add index.html
git commit -m "feat(agents): hide Edit + hire affordances for employees"
```

---

## Task 11: Issues — filter chips + role-aware default + My Issues page

**Files:**
- Modify: `index.html` (Issues section + add filter chips, add new my-issues section that's a thin wrapper / reuse)
- Modify: `app.js` (default-filter logic on entry)

We need two sidebar-reachable views: `data-page="issues"` (admin TEAM, default "All") and `data-page="my-issues"` (both roles MY, default "Mine"). Cleanest: make them point to the same underlying page section but apply different default filter on entry.

- [ ] **Step 1: Add filter chips above the Issues table**

In the Issues section, find the `<header class="page-head">` block. Just below it, insert:

```html
<div class="issues-filters">
  <div class="seg" id="issues-filter">
    <button data-filter="all">All</button>
    <button data-filter="mine">Mine</button>
    <button data-filter="assigned">Assigned to me</button>
    <button data-filter="awaiting">Awaiting my action</button>
  </div>
</div>
```

- [ ] **Step 2: Append CSS for filter spacing**

Append to `styles.css`:

```css
.issues-filters { margin: 8px 0 16px; }
```

- [ ] **Step 3: Make my-issues a duplicate page id with default filter**

In `app.js`, the page show() function uses `pages.forEach(p => p.classList.toggle('active', p.dataset.page === pageId));`. Currently each `<section data-page="...">` has a unique pageId. We need `data-page="my-issues"` to render the same content as `data-page="issues"` but with the "Mine" filter pre-selected.

Approach: add `data-page="my-issues"` as an ALIAS to the existing Issues page section. Modify the section opening tag from `<section class="page" data-page="issues">` to `<section class="page" data-page="issues my-issues">` (space-separated values), and update show() to match.

Modify the existing show() body in app.js. Find:

```javascript
function show(pageId) {
  pages.forEach(p => p.classList.toggle('active', p.dataset.page === pageId));
  ...
}
```

Replace with:

```javascript
function show(pageId) {
  pages.forEach(p => {
    const ids = (p.dataset.page || '').split(/\s+/);
    p.classList.toggle('active', ids.includes(pageId));
  });
  navItems.forEach(n => n.classList.toggle('active', n.dataset.page === pageId));
  try { localStorage.setItem('multifect:page', pageId); } catch (e) {}
  // apply default filter for my-issues vs issues
  const filterRoot = document.getElementById('issues-filter');
  if (filterRoot) {
    const want = (pageId === 'my-issues') ? 'mine' : 'all';
    filterRoot.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.filter === want));
  }
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}
```

(The rest of app.js stays the same.)

Also update the `<section class="page" data-page="issues">` to `<section class="page" data-page="issues my-issues">`.

- [ ] **Step 4: Wire filter chip toggling (visual only)**

Append to `app.js` inside the IIFE:

```javascript
const issuesFilter = document.getElementById('issues-filter');
if (issuesFilter) {
  issuesFilter.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON') return;
    issuesFilter.querySelectorAll('button').forEach(b => b.classList.remove('on'));
    e.target.classList.add('on');
  });
}
```

- [ ] **Step 5: Browser verification**

Open `index.html`. Confirm:
- Click "Issues" (admin TEAM) → page loads, filter chip "All" highlighted
- Click "My Issues" (MY) → same page renders, filter chip "Mine" highlighted (table content unchanged for the mock — that's fine)
- Click filter chips → highlight moves
- Switch to Employee role: Issues sidebar item disappears; My Issues remains

- [ ] **Step 6: Commit**

```bash
git add index.html styles.css app.js
git commit -m "feat(issues): add filter chips + role-aware default via my-issues alias"
```

---

## Task 12: Workflows — employee scoping (read-only)

**Files:**
- Modify: `index.html` (Workflows section: add data-role-only="admin" to "+ New Workflow" and edit affordances)
- Modify: `index.html` (Workflow Detail section: add data-role-only="admin" to "Edit in Builder" button)

- [ ] **Step 1: Hide create + edit affordances for employee**

In the Workflows page section, find the "+ New Workflow" button and add `data-role-only="admin"`:

```html
<button class="btn btn-primary" data-role-only="admin">+ New Workflow</button>
```

Also in workflows page: find any `wf-empty` "create new" card and add `data-role-only="admin"` to it.

In the Workflow Detail page section, find the "✎ Edit in Builder" button (line 780 area) and the "edit in builder →" link (line 838 area). Add `data-role-only="admin"` to both:

```html
<button class="btn btn-primary" data-page="builder" data-role-only="admin">✎ Edit in Builder</button>
<a class="link link-arrow" data-page="builder" data-role-only="admin">edit in builder →</a>
```

- [ ] **Step 2: Browser verification**

Open `index.html`, navigate to Workflows in admin role. Confirm:
- "+ New Workflow" button visible
- Empty/create card visible
- Click any workflow → Workflow Detail shows "✎ Edit in Builder" button
- Switch to Employee role:
  - Workflows page: "+ New Workflow" gone; empty/create card gone; existing workflow cards remain (read-only browse)
  - Workflow Detail: edit-in-builder buttons / links gone

- [ ] **Step 3: Commit**

```bash
git add index.html
git commit -m "feat(workflows): hide create + edit affordances from employee view"
```

---

## Task 13: Final verification pass

No code changes — just walk both roles end-to-end and capture any rough edges as separate fixup commits.

- [ ] **Step 1: Admin walkthrough**

Open `index.html` fresh (clear localStorage first: DevTools → Application → Local Storage → clear). Default role = admin.

Click each sidebar item top to bottom:
- ADMIN > Cockpit → 3 hero numbers, workflow ROI, bottlenecks, ops section all render
- ADMIN > 企业设置 → 4 docs, click each, click Edit + Approve flows
- ADMIN > Workflow Builder → existing builder loads
- MY > Dashboard → personal dashboard with "Mira" greeting
- MY > My AI → chat + 3 tabs (Persona/Delegation/Audit)
- MY > My Issues → Issues page with "Mine" filter pre-selected
- TEAM > Issues → Issues page with "All" filter
- TEAM > Workflows → workflows list with create + edit affordances visible
- TEAM > Agents → agent cards with Edit + Chat
- TEAM > People → 8 person cards, twin status pills
- DEMO PAGES > each detail page → renders without error

Verify role switcher exists on every page top-right.

- [ ] **Step 2: Employee walkthrough**

Switch role to Employee. Confirm sidebar shows only MY, TEAM, DEMO PAGES (no ADMIN).

Click each sidebar item:
- MY > Dashboard → still renders (greeting still "Mira" — known limitation, not a blocker)
- MY > My AI → renders
- MY > My Issues → "Mine" filter pre-selected
- TEAM > Workflows → renders; "+ New Workflow" button GONE; clicking workflow → detail page; "Edit in Builder" GONE
- TEAM > Agents → cards show only Chat (no Edit, no hire card)
- TEAM > People → 8 person cards, "Chat with X AI" → agent-chat with read-only banner

- [ ] **Step 3: Cross-cutting checks**

- Activity feed (Cockpit, admin only): shows at least one "Mira AI" entry with red AI badge avatar
- Click any agent → Agent Detail → "受以下约束" panel present
- Submit budget_caps.md edit → pending banner appears; click Approve → banner clears, pill goes green
- localStorage persists role + page across reload

- [ ] **Step 4: Capture rough edges**

For each visual or behavior issue found, file a small fixup commit. Common likely fixes:
- Greeting text in Dashboard / Cockpit hardcoded to "Mira" — could be made dynamic to current role's user
- People-card buttons should also work for the Mira card's "Chat with Mira AI" → would route to my-ai (already disabled, fine)
- Banner banner-readonly may overlap with chat header padding — CSS tweak

If everything looks acceptable, no further commits.

- [ ] **Step 5: Final commit (if fixups made)**

```bash
git add -p   # review fixups
git commit -m "polish: minor visual fixes from final pass"
```

---

## Spec Coverage Check

| Spec section | Implemented in |
|---|---|
| Roles + role switcher | T1 |
| Sidebar IA (4 sections, ordering) | T2 |
| DEMO note kept | T2 step 1 |
| Personal Dashboard (both roles) | T3 |
| Cockpit (3 hero, workflow ROI, bottlenecks, ops) | T4 |
| 企业设置 (4 docs, sign-off, history, diff list) | T5 |
| My AI (T3 scope: chat, persona, rules, audit) | T6 |
| People page (humans + twins) | T7 |
| Twin identity in feed + read-only chat banner | T8 |
| Agent Detail constraint module | T9 |
| Agents = 数字员工 only, Edit gated | T10 |
| Issues filter chips + my-issues alias | T11 |
| Workflows employee scoping | T12 |
| End-to-end verification | T13 |

All spec sections covered. Out-of-scope items (multi-sig, twin visibility settings, real backend) remain out per spec.

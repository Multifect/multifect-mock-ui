# Multifect Mock — UI/UX Redesign

**Date:** 2026-04-28
**Status:** Spec, awaiting implementation plan
**Scope:** Static HTML/CSS/JS mock at `multifect-mock-ui/{index.html,styles.css,app.js}`

## Context

Current mock is single-role (`Workspace Admin / Mira Hadley`) with one operational Dashboard, a flat Agents list of 数字员工 only, no central place for enterprise constraints, and a sidebar that exposes every page including detail states. Five product feedback items reshape it:

1. **Personal AI 分身** as a second class of agent, distinct from 数字员工
2. **Cockpit** — boss-facing efficiency view, separate from operational Dashboard
3. **企业设置** — central, signed-off constraint files (the "宪法" agents check before acting)
4. **Two-tier roles** (admin / employee) with role-aware navigation
5. **Sidebar IA** restructured around `ADMIN > MY > TEAM > DEMO`

This spec covers the design of all five together; they are interdependent.

## Decisions Summary

| # | Decision | Choice |
|---|----------|--------|
| 1 | Roles | 2-tier: `admin` + `employee` |
| 2 | Role switcher | Top-right dropdown (`View as: Admin / Employee`), demo affordance |
| 3 | 别人的 twins live in | New **People** page (Agents page = 数字员工 only) |
| 4 | 我的 AI page features | T3: chat + persona viewer + delegation rules + audit log |
| 5 | Twin identity in feeds/audit | Separate actor (`Mira AI`); avatar = Mira's face + "AI" 角标 |
| 6 | Cockpit relationship to Dashboard | Separate **admin-only page**; current Dashboard's ops content moves into Cockpit's bottom section |
| 7 | Cockpit hero | Three numbers in top row: 复合效率指数 + 节省人时 + 准确率 |
| 8 | Constraint files | 4 mock docs, single-admin sign-off, linear version history with diff, agent linkage on Agent Detail |
| 9 | Sidebar order | `ADMIN > MY > TEAM > DEMO`, ADMIN section hidden in employee view |
| 10 | DEMO section | Kept with explanatory note; detail pages still reachable via click-through |

## Sidebar IA

Role switcher pinned to top-right of every page (not in sidebar). Switches change which sections render and the content of role-aware pages.

```
ADMIN VIEW                          EMPLOYEE VIEW
─────────────                       ─────────────
ADMIN                               (no ADMIN section)
  Cockpit                           
  企业设置                          
  Workflow Builder                  

MY                                  MY
  Dashboard (personal)                Dashboard (personal)
  My AI                               My AI
  My Issues                           My Issues

TEAM                                TEAM
  Issues (org-wide)                   Agents (数字员工)
  Workflows                           People (read-only)
  Agents                              Workflows (我参与的, read-only)
  People                            

─── DEMO PAGES ───                  ─── DEMO PAGES ───
(以下页面均可从上方实际页面          (same note)
 自然点击进入,此处仅为 demo
 跳转方便而保留)
  Issue Detail                        Issue Detail
  Workflow Detail                     Workflow Detail
  Agent Detail                        Agent Detail
  Agent Chat                          Agent Chat
  New Issue Modal                     New Issue Modal
```

**Section ordering rationale:** ADMIN > MY > TEAM puts the highest-leverage workspace controls at the top for the primary admin user. Employees skip ADMIN entirely; their landing is MY > Dashboard.

**Removed from sidebar:** the existing footer block (`Tokens this cycle / Budget remaining` meter and `⚙ Settings` link). Settings → ADMIN > 企业设置. Token meter → Cockpit's ops section.

## Roles & Role Switcher

**Top-right control** on every page header (replacing or sitting beside the existing page-action area):

```
┌─────────────────────────┐
│ View as: ▼  Admin       │  ← dropdown, options: Admin / Employee
└─────────────────────────┘
```

**Behavior:**
- Switching role re-renders sidebar (ADMIN section appears/disappears) and reloads role-aware page content.
- Persisted in `localStorage` under `multifect:role` (matching the existing `multifect:page` pattern).
- Default = `admin`.
- Active user displayed in sidebar footer changes too: admin = Mira Hadley (Workspace Admin); employee = a representative employee like James R. (Engineering).

## Pages — Detailed Specs

### Dashboard (MY > Dashboard) — both roles

Identical structure for both admin and employee. This is each user's personal landing.

**Sections:**
1. **Greeting + date strip** (kept from current Dashboard)
2. **My queue** — issues assigned to me / awaiting my action (table, ~5 rows)
3. **My AI status panel** —
   - Twin online indicator
   - "本周代我做了 N 件事" with link → My AI > Audit
   - Last persona update timestamp
4. **My workflows** — workflows I'm participating in, with current status badges (e.g., "Reimbursement Approval — 3 awaiting your review")
5. **Personal throughput** — small stat row: "本周我处理了 X / 平均 Y / 周环比 Z"

**No org-wide content** here; everything is scoped to the current user.

### Cockpit (ADMIN > Cockpit) — admin only

The boss-facing efficiency view. Replaces the org-overview role of today's Dashboard.

**Layout (top to bottom):**

1. **Hero row — three large numbers:**
   - **复合效率指数** (0–100). Mock value `78`, `▲ 6 wk-over-wk`. Sparkline.
   - **节省人时** (this week). Mock value `312 hrs`, sub-text `≈ 8 个 FTE 的工作量`, `▲ 24% wk-over-wk`.
   - **准确率** (1 - 退回率). Mock value `94.2%`, `▲ 1.1pp wk-over-wk`.
2. **Workflow turnaround — AI vs baseline** (horizontal bar chart, one row per workflow). Each row shows two bars: pre-AI baseline (gray) and current (accent). Mock 4 workflows. Baseline label: "based on Q3 2025 baseline".
3. **瓶颈识别** (panel) — table of `Workflow → Step → Avg time → Suggestion`. Mock 5 rows.
4. **运营 section** (bottom, full-width, kept-style) — absorbs the current Dashboard panels:
   - Token consumption chart (current Fig. 1)
   - Live activity feed (current Fig. 2)
   - Stat row: agents online, budget burn

This bottom section is **not collapsed** — it's the second half of the Cockpit page. Boss skims top, ops people scroll for detail.

### My AI (MY > My AI) — both roles

T3 scope. The page for managing your own twin.

**Layout — three-column or stacked tabs:**

- **Left: Chat pane** (largest area). Same chat affordances as the existing Agent Chat page, but actor is your own twin. System message at top: "你跟自己的 AI 分身对话 — 完整权限". Suggested prompts row.
- **Right (or tab): Persona viewer.** A scrollable list of "我的 AI 学到了什么 / What your twin knows about you":
  - Each item is a card: fact / preference / decision pattern, with source ("from chat with finance-agent on 2026-04-12"), confidence score, and `Edit` / `Delete` / `Pin` buttons.
  - Top of panel: search + filter (by topic: 决策风格 / 偏好 / 事实 / 习惯).
  - Mock 12-15 items.
- **Right (or tab): Delegation Rules.** List of rules that let your twin act on your behalf:
  - Each rule: trigger condition + action + scope. Example: `When OOO + reimbursement < $500 → auto-approve. Active.`
  - `+ New Rule` button → modal with a form (condition picker, action picker, scope, expiry).
  - Mock 3-4 rules.
- **Right (or tab): Audit Log.** Chronological list of every action the twin took on your behalf:
  - Each entry: timestamp, action, target issue/workflow, triggering rule, outcome.
  - Filter chips: "Approved / Rejected / Replied / Escalated".
  - Mock 8-10 entries.

**Implementation note:** if column layout is too wide, use a left rail with tab-style sections (Chat / Persona / Rules / Audit) and one large content area.

### People (TEAM > People) — both roles

Lists every employee + the status of their twin.

**Layout:**
- Header: filters (department / team / role) and search.
- Grid of person cards. Each card:
  - Avatar (large) + name + role + dept
  - Twin status pill: `● 在线` (green) / `离线` (gray) / `未启用` (muted)
  - "Twin 训练度: 87%" or "Last refresh: 2d ago"
  - Two action buttons: `Chat with Mira` (opens human-to-human channel placeholder) / `Chat with Mira AI` (opens twin chat in read-only mode for non-self)
  - For yourself: `Chat with Mira` button is disabled or replaced with `→ My AI`
- Mock 8-10 people including the current user.

**Read-only twin chat** = same chat UI as agent-chat but with a banner "你正在以只读模式与 Mira 的 AI 分身对话 — 你的提问只用于查询信息,不会触发 Mira 的任何操作".

### Agents (TEAM > Agents) — both roles

Existing page, scoped to **数字员工 only** (no twins). No structural changes needed beyond removing any twin-shaped cards if they exist; ensure copy clarifies "数字员工" vs "AI 分身".

For employee view: Edit button removed from agent cards (employees can chat but not edit). Chat button stays.

### Issues (TEAM > Issues, admin) / My Issues (MY > My Issues, both)

- **My Issues** (both roles): existing Issues list filtered to "assigned to me" or "I am an approver".
- **Issues** (admin only, in TEAM): existing Issues list, unfiltered, org-wide.

Same underlying page component, different default filter. Filter chips at top: `All / Mine / Assigned to me / Awaiting my action`.

### Workflows (TEAM > Workflows) — both roles, scoped

- **Admin:** unchanged from current Workflows page (full list, edit & build).
- **Employee:** filtered to workflows the employee participates in. No "+ New Workflow" button. Click into Workflow Detail = read-only view (no edit affordances).

### 企业设置 (ADMIN > 企业设置) — admin only

Central management of constraint files.

**Layout (two-column):**

- **Left rail (narrow):** doc list with status pills.
  ```
  rules.md                       v3 ● live
  confirmed_arrangements.md      v7 ● live
  workflow_templates.md          v2 ● live
  budget_caps.md                 v5 ⚠ pending sign-off
  ```
- **Right pane (wide):** when a doc is selected:
  - Header: doc title, current version, "live since" date, last editor
  - Action buttons: `Edit` / `Approve` (if pending) / `History`
  - Body: rendered markdown of current live version
  - Below body: "Referenced by N agents" link

**Edit flow (mocked):**
- `Edit` reveals an inline markdown editor (textarea) with `Submit for sign-off` button at bottom.
- Submitting sets status to "pending sign-off"; banner appears: "Pending approval from any admin — submitted by Mira at 09:14".
- `Approve` button promotes pending to live, archives previous version, appends to history.

**History flow (mocked):**
- `History` opens a panel listing prior versions: `v2 · approved by Mira · 2026-03-15 · diff +12 / -4`.
- Clicking a version opens a side-by-side diff vs current live.

**Mock state:** rules.md, confirmed_arrangements.md, workflow_templates.md are live. budget_caps.md is in "pending sign-off" state — gives the demo a chance to show the sign-off button live.

### Agent Detail — add "受以下约束" module

Insert a new module on the existing Agent Detail page (placement: after the agent's system prompt, before tools / capabilities — needs to feel like core constraint, not metadata):

```
─ 受以下约束 ───────────────────────────────────
本 agent 在执行任务前必须 check 以下企业约束文件:

▸ rules.md @ v3 (live since 2026-03-15)        →
▸ budget_caps.md @ v5 (live since 2026-04-01)  →

These docs are managed in 企业设置. Changes require admin sign-off.
─────────────────────────────────────────────
```

Each `▸` row links to the doc in 企业设置. Mock per-agent association is hardcoded.

### Workflow Builder (ADMIN > Workflow Builder) — admin only

Existing builder page, no structural change. Just confirm it's hidden from employee view.

## Twin Identity Conventions (cross-cutting)

Apply these consistently in every place a twin appears (activity feed, issue history, workflow audit, People page, Agent Detail audit, etc.):

- **Avatar:** the human's avatar, with a small "AI" badge in the bottom-right corner. Distinct enough to spot at a glance.
- **Name:** `<Person> AI`. Examples: `Mira AI`, `James AI`. Not "Mira's AI" (possessive is verbose), not "Mira-Clone" (too sci-fi).
- **In feeds:** `Mira AI approved RMB-042 — rule: auto-approve <$500 (when OOO)`.
- **Filterable:** wherever there's an "actor" filter (e.g., feed, audit), twins are filterable as a separate group from humans and from 数字员工.

## Out of Scope (this iteration)

- Real backend / persistence — everything mocked in HTML.
- Multi-sig sign-off for constraint files (single-admin only this round).
- Visibility settings for twins (T4 — who can chat with my twin) — defer.
- Org chart / team hierarchy on People page — flat list this round.
- Notifications when constraint files change.
- Detail-page click-through enhancements beyond what's already wired in `app.js`.

## Open Questions

None at design time. Implementation may surface mock-data sizing questions (how many People cards, how many audit rows) — defer to plan.

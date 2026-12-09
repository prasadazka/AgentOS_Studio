# Sydiqa: UI guide

*As of 9 December 2026. This is the one document for Sydiqa's design: the rules, the decisions and what we have learned. Read it before any UI work. Where the code and this guide disagree, the code shows what is live; fix whichever is wrong.*

---

## 1. What Sydiqa is

- **Sydiqa** (sydiqa.com) is the product in this repo, which the code still calls "Agent OS" or "AgentOS Studio" in places. We sell it to **US enterprise teams that handle large volumes of records**: operations, data and finance teams.
- **Tagline:** *AI Agents for Enterprise Business Acceleration* (`BRAND.tagline` in `lib/brand.ts`).
- **In one sentence:** Sydiqa runs record-heavy workflows with AI agents, and stops for a person's approval at the steps you choose.
- **The brand promise is trust.** A person signs off on the decisions that matter. The design must feel calm, exact and honest.

**What the product really does today** (the only things we may claim):
- A visual workflow builder with six kinds of step: Start, Agent, Tool, Condition, Approval and End. An Approval step pauses the run until a person decides.
- Agents on OpenAI, Anthropic and Google models (the list is in `lib/models.ts`), each with its own instructions and allowed tools.
- About 150 built-in tools: files and PDFs, data cleaning and export, SQL, geospatial work, git and Google Cloud.
- Projects: upload files and ask questions about them in plain English, with charts in the answers.
- Maps of GeoJSON results.
- The flagship workflow: cleaning a groundwater well-records database (`backend/seed_gwdb_workflow.py`).

**What we must not claim** (missing or broken today):
- **Rejecting does not stop a run** (engineering item APR-1). The next step still runs. One approval can also overwrite another (APR-2). The website demo shows Approve only.
- **No real login.** Sign-in checks one hardcoded demo account (`lib/demo-auth.ts`). There is no SSO, and no users or roles (SEC-1).
- **No persisted audit trail,** no named approvers and no approvals inbox.
- **No SAP, Salesforce, Dynamics or Oracle connectors,** and no MCP client.
- **No customers, logos, testimonials or results numbers.** Never invent them. Don't write "Inc." until the company is formed.

**Backend limits the UI must live with** (these can't be fixed in `frontend/`):
- An approval waits only 300 seconds; the Approval step's own timeout setting is not read.
- A run is marked finished by the browser window that started it. If that window closes, the run stays "running" forever. The UI shows such runs as **Not finished** after an hour, and expired approvals as **Timed out**.

---

## 2. Where things stand

- **The redesign is done and live** on production and on https://sydiqa.com: the public home page, login and every app screen.
- **The repo has one branch, `main`.** Every push to main that changes `frontend/` deploys both sites:
  - `deploy.yml` deploys the production app (`agentos-frontend`, plus `agentos-backend` when the backend changes);
  - `deploy-sydiqa.yml` deploys `sydiqa-frontend`, which serves sydiqa.com. It is a separate file on purpose, so it can never break the main deploy.
- **Never push to main without Nazir's explicit OK for that change.** Do UI work on a new branch made from main.
- **In the app today:**
  - the top bar has Dashboard, Projects, Agents, Workflows and Map, plus a user menu;
  - the Tools page is hidden (`/tools` goes to `/dashboard`);
  - other features: Ctrl+K search, a first-time guide, run history (`?run=` links to a run), and a "Waiting for approval" card on the dashboard;
  - the login page shows only the form; the demo-credentials panel was removed.
- **On the home page:**
  - the intro film, then the tagline inking in;
  - What Sydiqa is, a numbers band and How it works;
  - the live run demo, "What's inside" and use cases;
  - a dark closing band.
- **Accessibility:** axe found no violations on 17 routes (1 December).

---

## 3. Character and references

- **Calm, exact, warm and premium,** like quality paper and a good instrument.
- **The website is expressive:** film, very large type, dark and light sections joined by curves, and words that ink in.
- **The app is quiet:** dense where it needs to be, hairline structure, no decoration. Motion only where it means something.
- **References:** terminal-industries.com (Nazir's favourite), with touches of warp.dev and elevenlabs.io. **Take techniques, never looks or assets.**
- **The mark** is four workflow steps joined in a zigzag (`components/brand/SydiqaMark.tsx`), followed by "Sydiqa" in Geist 500. It is drawn in the text colour: ink on paper, paper on dark.

---

## 4. Colour

All values live in `frontend/src/styles/tokens.css`, which the site and the app both use. The rules:

| Token | Use |
|---|---|
| `--paper` `#F7F4E8` | Website and login background (with grain). The app canvas (no grain). |
| `--surface` `#FFFFFF` | App panels, cards, tables and inputs |
| `--sunken` `#F3EFE1` | Table headers, code, read-only fields and skeletons |
| `--ink` `#0E0F12` | Main text and primary buttons |
| `--ink-2`, `--mute`, `--faint` | Secondary text; labels and help text; disabled text |
| `--rule`, `--rule-2` | Hairlines and borders; stronger borders and inputs |
| `--amber` `#FFA53D` | **Only where a person acts:** Approve, and the one key action per page (Book a demo). Always with ink text. **Never amber text.** |
| `--night` `#0B0B0C` | Dark sections, **on the website only** |

- **Status colours** (`--run-*`, `--wait-*`, `--ok-*`, `--no-*`, `--skip-*`) mean Running, Waiting for a person, Done, Rejected or failed, and Skipped. Use them only for status, and always with a label, never colour alone.
- **Step colours** (`--step-*`) are only for the icon tiles of the six step types.
- **Chart colours** (`--chart-1` to `--chart-6`) go in that order. Status colours are never chart colours.
- **No dark mode** in the app for now.

---

## 5. Type, space, shape and motion

- **Fonts:** **Geist** for all interface text; **Geist Mono** for labels, buttons, IDs, code, file names, timings and table numbers. Weights 400 and 500; 600 rarely; never bold paragraphs. Numbers in tables and stats use tabular figures.
- **App type scale:**
  - page title 24/30, 500, −0.02em;
  - section title 20/26;
  - big stat number 32/36, 400;
  - body and controls 14/20;
  - table cells 13/18;
  - labels and buttons 11–12 px Geist Mono, uppercase, +0.08em.
- **Website type:**
  - display `clamp(40px, 6.2vw, 104px)`, weight 400, −0.045em;
  - section headings `clamp(34px, 4.4vw, 64px)`;
  - lead text 19 px.
- **Spacing:** a 4 px base (4, 8, 12, 16, 20, 24, 32, 40, 48, 64). Page gutters are 24 px on desktop and 16 px on phones.
- **Radius:** 6 for small controls, 8 for buttons and inputs, 12 for cards, 16 for dialogs and the run window, and fully round for pills.
- **Depth:** hairlines, not shadows. Shadows only on floating layers (menus, dialogs, the approval card, toasts).
- **Grid lines with + markers:** website and login only, never inside the app.
- **Motion:**
  - easing `cubic-bezier(.2,.7,.2,1)`;
  - durations of 120 ms for hovers, 200 ms for menus and toasts, 320 ms for panels and 600 ms for run-window steps;
  - no scroll-tied effects in the app, and none on phones anywhere;
  - with reduced motion, state changes are instant.

---

## 6. Components

The components live in `components/ui/` and `components/run/`. The internal `/design-system` page shows every one in every state.

- **Buttons:**
  - Primary is ink. Approve is amber, for a person's decision only.
  - Secondary is outlined, Ghost is text only, and Danger is red and always asks for confirmation.
  - Labels are mono uppercase. Heights are 32, 40 and 44 px.
- **Inputs:** white, 1 px border, 8 px radius and 40 px high. Focus is a 2 px ink outline. Errors show in red text with an icon below the field.
- **Tables:** a sunken header with mono labels, 44 px rows, hairline separators and right-aligned numbers. Nazir chose tables over cards for the agent and workflow lists.
- **Cards:** white, 12 px radius, hairline border and no shadow.
- **Empty states:** one plain sentence and one primary action. No illustrations or emojis.
- **Loading:** skeletons, never full-page spinners.
- **Icons:** lucide-react, stroke 1.5, at 16, 18 or 20 px.
- **The run window is the signature of the product.** It is the app's real run view (`components/workflows/RunPanel.tsx`, `components/run/`) and the website demo (`site/RunDemo.tsx`):
  - the steps light up in turn;
  - the approval card slides in, showing what's being approved and the facts, then Reject and Approve;
  - the run record stacks underneath with timings.

  Reject appears only in the app, where a real person really rejects.

---

## 7. The intro film

- **What it is:** eight seconds of 3D paper on a rooftop at sunset. The camera whips in like the wind, a gust scatters a small ream from a stone table, and one sheet comes to the centre and becomes the page. **The film is final.**
- **Files:** only the web files are kept, in `frontend/public/paper-hero/` (1080p, 720p, a phone cut and two posters). **The 3D masters and sources were deleted,** so the film can't be edited, only replaced with a new film under the same file names.
- **Playback rules (built):**
  - It plays on a visitor's first visit, then not again for 7 days on that browser.
  - `/?film=1` always plays it and `/?film=0` never does.
  - Nothing else is on screen during the film. Any click, tap, scroll or key skips it, and a "Skip intro" button appears for keyboard users.
  - There is no film with reduced motion, data saver or a slow connection, or if the video can't start within 4 seconds.
  - No sound, no loop and no controls. It ends on the page's paper colour.
  - **No video anywhere in the app,** including login.

---

## 8. Words and truth

- **Write like a senior product writer:** plain, specific and short. US spelling. Sentence case for titles and buttons; labels are mono uppercase. Buyers spot AI-written copy immediately, and it costs us trust.
- **Never use:**
  - unlock, seamless, supercharge, empower, harness, elevate, leverage, robust, effortless, magic, next-gen, AI-powered;
  - "Meet X", "not just X but Y", rhetorical questions;
  - exclamation marks, emojis, cute microcopy and em-dash chains.
- **Error messages** say what happened and what to do next.
- **Every claim must pass section 1.** Show only what the code really does, or label it clearly as coming later.

---

## 9. Open decisions

| Decision | Current default |
|---|---|
| Where "Book a demo" goes | `mailto:hello@sydiqa.com`. **That inbox can't receive mail yet:** sydiqa.com has no MX records. Set up the mailbox, or switch to a booking link. |
| A photoreal pass of the film | Later, with a paid Runway or Kling plan. It would replace the same files, with no code changes. |
| Commercial-use terms for the AI-made rooftop image | Check before a wider launch |
| Fixes needed before claiming more | Server security fixes, SEC-1 (real login), APR-1 (reject stops the run) |
| About, Privacy and Terms pages | Not written yet |

---

## 10. What Nazir likes and dislikes

**He likes:**
- bright, warm and premium;
- terminal-industries.com;
- real-looking imagery;
- big calm type;
- the run window;
- little text on the home page;
- plain-English explanations;
- decisive work, shown finished.

**He rejected:**
- a cream look with a serif font;
- a dark "Signature Blue" look ("too dark, flat, boring");
- bright gradients in boxes ("plain old boxes");
- abstract 3D ("balls jumping around");
- AI shots of hands;
- ghostly blur transitions;
- anything that looks animated rather than real;
- camera shake;
- scroll-tied moments on phones;
- a pricing section (built, then removed: don't add it back unasked).

**How to work with him:**
- **Lead and decide.** Don't hand him a list of options; make the call and explain it in a line. Safe, rule-driven pages get rejected, so aim high.
- **Show finished work** as a local page or link he can open in his browser, not screenshots or artifacts.
- **Explain in plain words;** he is not technical.
- **Never spend money or AI credits** without his explicit OK.

---

## 11. Screens still to design

From the research into other products. The backend needs are noted, because most of these depend on data the backend doesn't store yet.

- **Approvals inbox** (the dashboard card covers this for now):
  - Waiting and Decided tabs, and a table: request, workflow and run, requested, waiting for, status.
  - A two-column review page: on the left what, why and where the data came from; on the right the payload, a comment, Reject / Edit / Approve, and **Next request →** to work through the queue.
  - An "Expires in…" chip, once the backend stores a timeout.
  - A decided item keeps "Approved by · time · comment". Named approvers need users.
- **Run history and audit** (run history exists):
  - a small KPI strip (runs, success rate, average duration);
  - approval steps drawn as distinct nodes in the run detail, and a click on any step showing its input and output;
  - later: a "why" line on each agent action, and an audit log of approvals, rejections and changes with who, when and a comment (needs a persisted audit trail).
- **Settings and governance:**
  - per-agent governance ("Tools: 4 of 150", rules written as sentences);
  - policies written as sentences with an on/off switch;
  - "Ask before writing to external systems" on by default, with a loud red warning when it's switched off;
  - roles (Admin, Builder, Reviewer, User) once users exist;
  - spend per agent once cost is stored.

---

## 12. How to work

- **Who does what:**
  - Nazir decides look, story and spending;
  - Satya is the manager;
  - Prasad owns the code and the repo;
  - Prabhjot owns the backend;
  - Bharath builds engineering items;
  - Claude does UI design and front-end presentation.
- **Stay in `frontend/`.** Don't change `backend/`, `agent_os/`, API calls or data logic in hooks.
- **Bharath's frontend items are off-limits:** FE-1 (the typed API client), FE-2 (the event-stream hook), FE-3 (autosave; `storedGraph()` in `workflows/[id]/page.tsx` sits on his save code), FE-4 (file delete and download), FE-5 (the data-fetching layer) and FE-8 (small bugs).
- **Run locally:** the backend on SQLite with seed data from the project's `.venv` (Python 3.12), and the frontend with `npm run build` then `next start`. **Never point the local UI at the production API.**
- **Check your own work:**
  - every screen works from 320 to 1920 px wide, with no sideways scrolling and no console errors;
  - take screenshots of changed routes at about 390, 768, 1366 and 1920 px (headless Edge with Playwright works);
  - `npm run build` passes;
  - click through each changed screen to confirm its features still work.
- **Accessibility:**
  - WCAG 2.2 AA: text contrast at least 4.5:1, visible focus, everything works from the keyboard;
  - hit targets of 24 px, or 44 px on touch;
  - reduced motion respected.

---

## 13. Where things are in the code

| What | Where |
|---|---|
| Tokens | `frontend/src/styles/tokens.css` |
| Brand name, tagline, contact | `frontend/src/lib/brand.ts` |
| Components | `frontend/src/components/ui/`, `components/run/`, `/design-system` page |
| Website | `frontend/src/components/site/` (`Home.tsx`, `home.module.css`, `RunDemo.tsx`) |
| Login | `frontend/src/app/login/` (sign-in check in `lib/demo-auth.ts`) |
| App frame | `frontend/src/components/layout/` (`TopNav.tsx`, `CommandPalette.tsx`, `AuthGate.tsx`) |
| Run view and history | `frontend/src/components/workflows/RunPanel.tsx`, `RunHistory.tsx` |
| Film files | `frontend/public/paper-hero/` |
| Deploys | `.github/workflows/deploy.yml` (production), `deploy-sydiqa.yml` (sydiqa.com) |

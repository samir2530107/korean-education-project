# The Cost of Academic Success — Interactive Research Dashboard

Korean Culture university final project: *Does South Korea’s pursuit of academic excellence come at the expense of students’ well-being and equal educational opportunities?*

The website is an **interactive research dashboard**: a topic menu opens one research panel at a time (overview, question, history timeline, achievement, private education, well-being, inequality, balance sheet, reform, video evidence, conclusion, **Your Turn** (quiz and private reform-priority builder), sources). The full argumentative essay lives on its own page.

## Run it locally

**No installation, build step or server is required.**

1. Download/copy this folder.
2. Double-click **`index.html`** (or right-click → Open with → a modern browser: Chrome, Edge, Firefox or Safari).
3. The dashboard opens on the Overview topic. Use the left menu — or the **Menu** button on small screens — to open any topic.

Optional (identical result): serve the folder over HTTP, e.g.
`python3 -m http.server 8000` in this directory, then visit `http://localhost:8000`.

### The essay page

Open **`essay.html`** directly, or use the “Read the full essay” button in the sidebar / topbar. It has a print / save-as-PDF button and needs nothing else.

## Dependencies

- **Core dashboard: zero dependencies.** Plain HTML5 + CSS3 + vanilla JavaScript in separate files. No frameworks, no CDNs, no build tools. All charts are hand-built SVG. Works fully offline, including from `file://`.
- **Videos (Video Evidence topic only): internet connection.** The three videos are **click-to-load** `youtube-nocookie.com` embeds. No YouTube iframe or network request exists until a visitor selects “Load video.” Streaming then requires internet; every other topic, chart and control works offline, with a clear load button remaining in each video frame. The videos are:
  - BBC News, “South Korean students prepare for eight-hour ‘hardest exam in the world’” (18 Nov. 2021, 5:00) — https://www.youtube.com/watch?v=XLDqRRp_ERQ
  - DW Documentary, “School, pressure & innovative education — Founders Valley (1/5)” (24 Nov. 2018, 26:01) — https://www.youtube.com/watch?v=zBQWhOSDykk
  - Reuters, “Half a million South Koreans attend nationwide exam” (16 Nov. 2023, 1:24) — https://www.youtube.com/watch?v=z2UnEGhflsE
- **Theme preference, exploration progress and an explicitly saved reform brief** use `localStorage` when the browser allows it; if storage is blocked (some `file://` setups), the controls still work for the session. Quiz answers and brief content are never uploaded.

## Using the dashboard

- **Menu → topic:** every menu item, KPI card and topic tile opens its topic; the browser back/forward buttons work, and each topic has a shareable `#/name` link. Previous/next controls at the bottom of every topic support a guided path.
- **Search:** use the topbar Search button, `Ctrl/⌘ + K`, or `/` to search all 13 topic views and the essay entry. Results are ranked by title, section headings and matching text.
- **Your Turn:** take a five-question evidence quiz with immediate sourced feedback; then choose three reform priorities, write a rationale, and save, copy or download the resulting brief. This is a private learning activity, not a public poll or a policy-impact simulation.
- **Exploration progress:** visited topics receive a check mark and the sidebar tracks 12 topics; “Reset progress” clears the local trail.
- **Charts:** hover, tap or Tab-focus any bar for a tooltip with value, unit, year and population. Each of the five figures has a `<details>` data table and a nearby original-source link.
- **Selectors:** Figure 2 (private education) switches indicator and year view; Figure 4 (inequality) switches survey year and indicator; the Balance Sheet switches between achievement, comparison and well-being lenses.
- **Timeline:** year tabs, ← → buttons, or arrow/Home/End keys; every event links to its original source.
- **CSV:** “Download chart data as CSV” exports all verified private-education values with units, populations and sources.
- **Sources:** filter the 15 Works Cited records by type (official / empirical / context / media) and expand the methodology notes.

## Files

| File | Purpose |
|---|---|
| `index.html` | The dashboard (13 topic views, including Your Turn) |
| `styles.css` | Dashboard design system (light/dark themes, responsive) |
| `script.js` | Router, core interactions and SVG charts (vanilla JS) |
| `engagement.css` | Search, progress, quiz and priority-builder styles |
| `engagement.js` | Search, progress, topic pager, quiz and private brief logic |
| `essay.html` / `essay.css` / `essay.js` | Standalone 1,194-word essay + MLA 9 Works Cited |
| `DESIGN.md` | Website design concept & content structure |
| `research/source-database.md` | 15 verified source records (classification, findings, limits) |
| `research/evidence-matrix.md` | Claims ↔ evidence ↔ limitations matrix |
| `research/verification-log.md` | What was opened, when, and what was extracted |
| `research/quality-control.md` | Academic + technical QC report |
| `research/essay.md` | Essay in Markdown |
| `research/*.pdf, *.txt, *.html` | Saved copies of inspected original sources |

## Data honesty note

Every statistic shown in the dashboard comes from an opened original source (Korean official surveys, OECD/PISA records, peer-reviewed studies) and carries its indicator, year, unit, population and source link. Association is never presented as causation, policy intentions are never presented as evaluated effects, and the videos are used for qualitative context only — no statistic is taken from them. Verification completed 4 December 2026; external sources may change afterwards.

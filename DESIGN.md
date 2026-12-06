# Website Design Concept & Content Structure

**Deliverable 6 — interactive dashboard with participation layer (updated 4 December 2026)**

The site was rebuilt from an editorial long-scroll publication into an **interactive research dashboard**. The evidence base, academic discipline and required interactions are unchanged; the organising metaphor is now an analysis workspace: a persistent topic menu on the left, one topic panel at a time, and data cards instead of newspaper columns.

## 1. Concept

> “A research dashboard for one question.” The reader behaves like an analyst: pick a topic from the menu, inspect its KPI cards, charts, tables and research notes, then jump to the next topic. Everything statistical remains traceable to an opened original source.

Design inspirations: the interactivity of an analytics dashboard (KPI cards, view switching, selectors), the chart discipline of Our World in Data (indicator, unit, population, method and source beside every figure), and the restraint of a university research centre (no decorative animation, no fake gauges).

## 2. Layout system

```
┌────────────┬──────────────────────────────────────────────┐
│  Sidebar   │  Topbar: scroll progress · menu (mobile) ·    │
│  (fixed,   │          topic title · theme toggle · Essay   │
│  268px)    ├──────────────────────────────────────────────┤
│  brand     │                                              │
│  nav groups│   Main: ONE topic view at a time             │
│  progress  │   (cards, charts, activities, topic pager)   │
│  essay btn │                                              │
│  meta      │                                              │
│            ├──────────────────────────────────────────────┤
│            │  Footer: project line, sources, essay links  │
└────────────┴──────────────────────────────────────────────┘
```

- **Sidebar** is persistent on desktop and becomes a slide-in drawer with backdrop below 1080px (hamburger in the topbar, close button, backdrop click and Escape all close it).
- **Router:** hash-based (`#/wellbeing`). Clicking any menu item or in-page card link switches the visible topic, updates the topbar title, `document.title`, `aria-current`, and scrolls smoothly to the top (disabled under `prefers-reduced-motion`). Invalid hashes fall back to the overview; deep links and the browser back button work.
- **Theme toggle:** light/dark with CSS custom properties; choice persists via `localStorage` (wrapped in try/catch for `file://` safety) and defaults to the OS preference.
- **Participation layer:** a separate `engagement.js`/`engagement.css` adds local search, visited-topic progress, previous/next pagers, a sourced evidence quiz and a private reform-priority brief. No account, analytics, backend or public poll is implied.
- **Privacy:** progress and a brief are written to `localStorage` only when the browser allows it; the brief is stored only after the user presses Save. Quiz answers are not stored or transmitted.

## 3. Navigation — menu mapped to the essay

The menu mirrors the essay’s argument structure, grouped for scanning:

| Group | Menu item | View | Essay correspondence |
|---|---|---|---|
| Start here | Overview | `#/overview` | Dashboard home: research question, finding, 6 KPI cards, topic tiles |
| Start here | Research Question | `#/question` | Question, verdict, refined thesis, three propositions |
| The evidence | History & Culture | `#/history` | Essay ¶2 (historical/cultural background) + sourced interactive timeline |
| The evidence | Academic Achievement | `#/achievement` | Essay ¶3 (benefits/counterargument side) |
| The evidence | Private Education | `#/private` | Essay ¶4 (private-education costs) |
| The evidence | Student Well-being | `#/wellbeing` | Essay ¶5 (well-being and causal limits) |
| The evidence | Inequality | `#/inequality` | Essay ¶4–6 (unequal opportunity) |
| The evidence | Balance Sheet | `#/balance` | Essay ¶6 (counterargument + rebuttal) |
| Outlook | Reform & Policy | `#/reform` | Essay ¶7 (existing reform + recommendations + future implication) |
| Outlook | Video Evidence | `#/media` | New: three sourced broadcaster videos (S13–S15) |
| Outlook | Conclusion | `#/conclusion` | Essay ¶8 |
| Participate | Your Turn | `#/engage` | Five-question evidence check; three-priority reform brief; private save/copy/download |
| Reference | Sources & Method | `#/sources` | MLA 9 Works Cited (15 records), filters, methodology notes, research files |

## 4. Interaction inventory (all working, all tested)

1. **Topic menu / router** — click any menu item, KPI card or tile to open that topic; back/forward and deep links work.
2. **Timeline controls** — year tabs (ARIA tablist), prev/next buttons, arrow/Home/End keys, live region, per-event source link.
3. **Chart tooltips** — hover, keyboard focus and tap; positioned to stay on-screen; Escape and scroll dismiss.
4. **Figure 2 selectors** — indicator dropdown (5 verified indicators) × year view dropdown (compare / 2024 / 2025) with live readout and method text.
5. **Figure 4 selectors** — survey-year segmented control (2024/2025) × indicator dropdown (spending/participation); ratio callout and source link update per year.
6. **Achievement/well-being comparison** — Balance Sheet segmented control (Achievement / Compare / Well-being) dims the non-selected panel and updates a live summary.
7. **Income comparison** — supported by verified survey data (S3/S4 Table 11) and implemented as Figure 4.
8. **Expandable research notes** — `<details>` notes plus an “Expand/Collapse research notes” toggle in Sources.
9. **Source filters** — All / Official / Empirical / Context / Media with a live count status.
10. **CSV export** — downloads every verified private-education, school-level and income value with units, population and source columns.
11. **Scroll progress** — topbar bar tracks document scroll with proper `progressbar` semantics.
12. **Mobile menu** — drawer with backdrop, focus return, Escape handling; auto-closes above 1080px.
13. **Theme toggle** — light/dark, persisted, `aria-pressed` synced.
14. **Click-to-load videos** — each card starts as a local, keyboard-operable button; no iframe or third-party request exists until the user clicks. The loaded embed has a descriptive `title`, a `youtube-nocookie` URL and full-screen support.
15. **Project search** — topbar dialog, `Ctrl/⌘+K` or `/`; all 13 views plus the essay entry, weighted title/heading/body ranking, snippets, no-result reset and Escape close.
16. **Guided topic pager** — previous/next links appended to every topic, with position count and overview return.
17. **Exploration progress** — local visited-topic check marks, 12-topic progress meter and reset control.
18. **Evidence quiz** — five single-best-answer questions, answer-specific visual state, immediate explanation and original-source link, running score, final result and retry.
19. **Reform priority builder** — maximum three of six priorities; live brief; rationale with 600-character limit; private local save, clipboard copy, UTF-8 text download and clear control. No outcome simulation.

## 5. Data visualisation rules

Every chart card carries: figure number, indicator name, unit, year(s), population/method note, original-source label and a direct link to the source record; charts with non-obvious values also provide a `<details>` data table. Charts are hand-built SVG (no libraries):

| Figure | Type | Data (verified) | Source |
|---|---|---|---|
| 1 | Grouped bars | PISA 2022 means: KOR 527/515/528 vs OECD 472/476/485 | S1 |
| 2 | Bars + 2 selectors | 5 private-education indicators × 2024/2025 | S3, S4 |
| 2b | Bars | 2024 participation by school level: 87.7 / 78.0 / 67.3% | S3 |
| 3 | Grouped bars | KYRBS 2025 by sex: stress 32.9/50.3, depression 21.7/29.9, sleep sufficiency 28.3/16.9% | S5 |
| 4 | Horizontal bars + selectors | Income-group spending/participation, 2024 & 2025 | S3, S4 |

Unlike populations are never combined in one chart; sex-stratified health data are never averaged without weights.

## 6. Video integration (S13–S15)

Three videos from established broadcasters, each opened and verified on its YouTube record before embedding (channel, upload date, duration): **BBC News** (5:00, 18 Nov 2021 — student voices), **DW Documentary** (26:01, 24 Nov 2018 — system portrait; featured, 21:9 frame), **Reuters** (1:24, 16 Nov 2023 — exam-day scale). Each card shows full metadata, “What it shows”, “How this project uses it”, an MLA 9 citation and the original link. The embed itself is click-to-load for privacy, performance and offline resilience: there is no YouTube request before consent, and the local page still has a clear video control when offline. A criteria panel states their role: qualitative context only, P3-M tier, no statistics taken from video, broadcaster framing claims (e.g., DW’s suicide-rate line) attributed and not adopted. Videos need internet; a visible note says everything else works offline.

## 7. Visual system

- **Palette (light):** warm off-white `#f4f2ec`, charcoal ink `#23262b`, muted dark red accent `#93312f`, deep-green positive `#3d6b4f`, dark charcoal sidebar `#22262d`. **Dark theme** re-maps every token (accent lightens to `#d97a68` for contrast). Chart fills use CSS variables, so themes recolor charts automatically.
- **Typography:** system UI stack (no external font dependency); tabular numerals for data; eyebrow labels in small caps for wayfinding; KPI numbers at 800 weight.
- **Cards and restraint:** 12px radius, 1px border, soft two-layer shadow and flat colour surfaces. No entrance animation, parallax, hover lift, gradient hero art or decorative motion. Short transitions remain only for functional state changes (menus, progress, tooltip visibility and emphasis), and all are suppressed under `prefers-reduced-motion`.
- **Accessibility:** skip link, one `<h1>` (topbar) + labelled `<h2>` per view, `aria-current` nav state, ARIA tablist timeline, `role="tooltip"`, live regions for readouts/filters/summaries, visible focus rings, ≥4.5:1 text contrast in both themes, semantic `<figure>/<figcaption>/<details>/<dl>`, full keyboard operation.
- **Responsive:** 3-col KPI → 2-col → 1-col; sidebar → drawer at 1080px; grids collapse at 760px; topbar compacts and hamburger label hides on very small screens. Print stylesheet strips chrome and prints the active topic.

## 8. Design choices and why

- **One topic at a time:** reduces the cognitive load of a long, evidence-heavy assignment while hash routes preserve deep links and browser history.
- **Sidebar grouped by the essay’s logic:** makes the website an extension of the written argument rather than an unrelated dashboard.
- **Static HTML/CSS/vanilla JavaScript:** keeps the work inspectable and usable offline from a local folder; there is no build chain or third-party runtime dependency.
- **Hand-built SVG plus tables:** values, populations and methods stay visible and auditable; the table gives keyboard and screen-reader users a complete non-visual equivalent.
- **Click-to-load media:** protects privacy and offline use by ensuring no YouTube request occurs until the viewer explicitly asks for it. The original broadcaster citation remains available even if the video cannot load.
- **Flat surfaces and no decorative movement:** cards, rules and typography establish hierarchy without hover lifts, entrance animation or ornamental gradients. State transitions remain only where they help orientation and are disabled for reduced-motion users.
- **Local, private participation:** search, progress, quiz and reform brief work without accounts or a server. No public opinion data are simulated.
- **Light/dark tokens and system type:** support comfortable reading without external fonts. Theme persistence and other storage are wrapped in `try/catch` so restricted local-file storage does not break the site.

## 9. File structure

```
korean-education-project/
├── index.html      dashboard: 13 topic views, sidebar, search, topbar (semantic HTML5)
├── styles.css      dashboard design system (CSS3 variables, light/dark, responsive)
├── script.js       router + core interactions + SVG charts (vanilla JS, no libraries)
├── engagement.css  search, progress, quiz and priority-builder styles
├── engagement.js   participation layer (no libraries or network calls)
├── essay.html      standalone essay page (unchanged content)
├── essay.css       essay stylesheet (preserved editorial design)
├── essay.js        essay progress/print script
├── DESIGN.md       this concept document
├── README.md       running instructions
└── research/       source database (15 records), evidence matrix, verification
                    log, QC report, essay.md, and saved original-source files
```

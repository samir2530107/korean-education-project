# Final Academic and Technical Quality-Control Report — Edition 2

**Audit dates:** 4 December 2026 (edition 1: research, essay and first website; edition 2: dashboard rebuild and video sourcing, same day)  
**Deliverable:** *The Cost of Academic Success: South Korea’s Competitive Education System*  
**Overall result:** **Pass after corrections.** The current requirements checklist and click-to-load media/network audit are in `requirements-audit.md`. Edition 3 adds the participation layer described in `interaction-quality-control.md`: 178 functional assertions passed, axe found zero violations across all 13 views, and responsive/HTTP/direct-file tests were clean. Earlier academic findings for the unchanged essay stand.

## A. Academic quality control

### A1. Essay (unchanged since edition 1 — findings carried forward)

| Check | Result | Evidence / action |
|---|---|---|
| Research question preserved | **Pass** | The full question appears in `evidence-matrix.md`, the essay and the dashboard’s Overview and Question topics. |
| Thesis within the approved argument | **Pass** | The refined thesis affirms real aggregate achievement while identifying unequal private preparation and pressure on time/well-being. |
| Length | **Pass** | 1,194 whitespace-delimited words excluding title and Works Cited; eight body paragraphs. |
| Required coverage | **Pass** | History/culture (¶2), benefits (¶3), private-education finance and inequality (¶4), well-being and causal limits (¶5), counterargument and rebuttal (¶6), reform and recommendations (¶7), future implication and conclusion (¶8). |
| Numerical fidelity | **Pass** | Essay and dashboard values match the extracted official reports (PISA 527/515/528 vs 472/476/485; 84%/23%; 97-point gap; 22% low life satisfaction; 71% and 5.6% of GDP; 2024: 29.2tn/80.0%/7.6h/474k/592k; 2025: 27.5tn/75.7%/7.1h/458k/604k; income 676k/205k and 662k/192k; KYRBS 32.9/50.3, 21.7/29.9, 6.6/5.9h). |
| Balanced treatment and causal discipline | **Pass** | Belonging, near-average PISA SES gap, remediation value and the 2025 aggregate improvement remain; association is never rewritten as causation. |
| Policy vs. project recommendations | **Pass** | Dashboard Reform topic labels the Ministry’s measures “Existing policy · Intentions, not evaluated effects” and the four recommendations “This project’s synthesis.” |
| MLA 9 correspondence | **Pass** | Twelve alphabetised essay entries with matching in-text citations; **Lee et al.** / **Park et al.** forms; no fabricated page numbers. |

### A2. Video sources (new in edition 2)

| Check | Result | Evidence / action |
|---|---|---|
| Videos verified before use | **Pass** | Each YouTube record was opened (not just searched): BBC News `XLDqRRp_ERQ` (uploaded 18 Nov 2021, 5:00), DW Documentary `zBQWhOSDykk` (24 Nov 2018, 26:01), Reuters `z2UnEGhflsE` (16 Nov 2023, 1:24). Channel, date, duration and description recorded in `source-database.md` (S13–S15) and `verification-log.md`. |
| Broadcaster accountability | **Pass** | All three are official channels of established international broadcasters. An on-topic travel-vlog candidate was inspected and rejected as not academically accountable. |
| Role delimited | **Pass** | Classified P3-M (media). The dashboard states next to the embeds and in Sources that videos are qualitative context only; no statistic is taken from any video; the essay does not cite them. |
| Framing claims not adopted | **Pass** | DW’s description claim that the system is “blamed for the soaring suicide rate” is attributed to the broadcaster on the video card; the project continues to use no suicide statistic, consistent with edition-1 exclusion 4. |
| Citation form | **Pass** | MLA 9 video citations (creator/channel, title, container, upload date, URL) appear on each video card and in the website Works Cited list. |
| Website Works Cited reconciliation | **Pass** | 15 alphabetised records = 12 research sources + 3 videos; the filter counts (6 official, 3 empirical, 3 context, 3 media) reconcile with the source database. |

## B. Technical quality control (edition 2 — dashboard)

### Test environment

- Node.js v20.20.2; `node --check` for JavaScript syntax.
- **jsdom 29.1.1** functional test harness executing the real `script.js` against the real `index.html` (131 assertions; console `error`/`jsdomError` capture).
- Python `html.parser` tag-balance check on `index.html` and `essay.html`.
- Programmatic reference integrity: local file targets, `#/route` targets, `aria-labelledby`/`aria-controls` IDs, `rel="noopener"` on external links.
- No real browser engine was available in this round (edition 1 used Playwright/Chromium for the previous layout); rendering-dependent claims are therefore listed as residual limitations rather than asserted.

### Functional results — 131/131 automated checks passed

1. **Router:** all 12 topics open via `#/name`; exactly one view visible at a time; invalid hash falls back to overview; legacy `#name` hashes still route; `aria-current`, topbar title and `document.title` update per view.
2. **Timeline:** 7 year tabs built; prev/next with disabled boundaries; direct year jump; ArrowLeft/Right and Home/End; `aria-selected` roving tabindex; per-event source URL and label swap; `01 / 07`-style counter.
3. **Charts:** all five SVG charts render with correct bar counts (PISA 6, level 3, well-being 6, private 2→1 with year selector, income 2); tooltips show correct values on hover, hide on leave, and every bar exposes `tabindex="0"` + `aria-label`.
4. **Selectors:** all five private-education indicators × three year views with matching readouts and method text; income 2024/2025 × spending/participation with ratio (3.3×/3.4×) and pp-gap updates and per-year source-link swaps.
5. **Balance sheet:** achievement/compare/well-being emphasis states, `aria-pressed` sync and live summary text.
6. **Sources:** 15 entries; filters return 15/6/3/3/3; live status text; expand/collapse-all notes toggle with synced button label (4 notes).
7. **Media view (edition-2 historical check; superseded):** initial implementation used 3 iframes. The current edition uses 3 local click-to-load buttons; no iframe exists until click. See `requirements-audit.md`.
8. **CSV export:** download triggered with expected filename and toast confirmation; export includes private-education, school-level and income rows with units, populations and sources.
9. **Theme:** loads from OS preference/storage; toggles `data-theme`, `aria-pressed`, button label and `theme-color` meta; toggles back cleanly.
10. **Mobile menu:** opens via hamburger, closes via backdrop, close button and Escape; `aria-expanded` synced.
11. **Integrity:** every `#/` link resolves to a real view; every local `href`/`src` file exists; all `aria-labelledby`/`aria-controls` targets exist; all external links carry `rel="noopener noreferrer"`.
12. **Errors:** zero uncaught exceptions and zero `console.error` output across the full interaction sweep.

### Accessibility and standards (code-level audit)

- Semantic structure: one `h1` (topbar), labelled `h2` per view, `nav`/`main`/`aside`/`footer` landmarks, skip link, `figure`/`figcaption`, `details`/`summary`, `dl` metadata.
- ARIA: `progressbar` with live values, tablist timeline, `role="tooltip"`, `aria-live` readouts (chart readout, balance summary, filter status), `aria-pressed` on all toggle buttons, `aria-current="page"` nav state.
- Keyboard: full operation without a pointer (menu, tabs, chart bars, selectors, details, filters); visible `:focus-visible` rings.
- Motion: all transitions/animations suppressed under `prefers-reduced-motion`; smooth scrolling and focus-on-switch disabled in that mode.
- Themes: both palettes designed to ≥4.5:1 for body text (charcoal-on-off-white `#23262b`/`#f4f2ec`; dark `#e9e7e1`/`#12151a`; accent values chosen per theme).
- Print: chrome hidden, active topic prints without shadows.
- Responsive breakpoints at 1240/1080/760/420 px restructure grids, collapse the sidebar to a drawer and compact the topbar.

### Link and asset results

- All local references resolve (`styles.css`, `script.js`, `essay.html`, `essay.css`, `essay.js`, four `research/*.md` documents).
- `essay.html` was migrated to its own `essay.css` (a preserved copy of the edition-1 stylesheet) so the dashboard rewrite cannot regress the essay page; its “Sources & methodology” link was updated to the router format `index.html#/sources`.
- External URLs are the same verified source records as edition 1 plus three YouTube video records and two companion article links (BBC, DW), all opened during verification.

## C. Failures found and corrected in edition 2

| Failure discovered | Detection | Correction |
|---|---|---|
| Router executed before `progress`/`tooltip` constants were initialised (temporal dead zone), aborting the whole script on load | jsdom harness: timeline tabs never built; view switching dead | Reordered `script.js` (theme → sidebar → progress → tooltip → router → …); full suite rerun clean |
| Rewriting `styles.css` for the dashboard would have broken the essay page, which shared it | Reference audit before rewrite | Copied the edition-1 stylesheet to `essay.css` and repointed `essay.html`; essay design preserved |
| `essay.html` linked the old fragment `index.html#sources`, invalid under hash routing | Reference audit | Updated to `index.html#/sources`; router also accepts legacy `#name` hashes defensively |
| Test-harness gaps (`matchMedia`, `URL.createObjectURL` absent in jsdom; jsdom resource-loader `responseStart` noise) | Harness run | Stubbed in the harness only; confirmed `responseStart` appears nowhere in project code; no product change needed |

## D. Residual limitations

- **Edition-2 browser limitation superseded.** A real-browser round was completed in edition 3 with Playwright/Chromium 136, axe 4.10.2, direct `file://` execution and a six-width responsive sweep. See `interaction-quality-control.md`. Cross-browser certification remains outside scope.
- **Videos require internet and YouTube availability**, which can vary by region/network; all other functionality is fully offline.
- Automated checks do not replace testing with every assistive technology or cross-browser certification (Chromium-lineage only in edition 1; none executed in edition 2).
- The evidence remains strong on scale, distribution and plausible mechanisms, but not on the independent causal effect of private tutoring or examination competition; the essay and dashboard preserve that boundary, and the videos add testimony, not measurement.

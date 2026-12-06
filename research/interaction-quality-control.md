# Interaction Layer Quality Control — Edition 3

**Audit date:** 4 December 2026  
**Scope:** project search, exploration progress, topic pagers, five-question evidence quiz, private reform-priority builder, responsive behaviour, accessibility and regression coverage.  
**Overall result:** **Pass after corrections.** Current result after the requirements round: **178 functional assertions passed (138 core + 40 participation-layer assertions)**; axe 4.10.2 reported zero violations on all 13 views; no horizontal overflow was found at six tested widths; no page or console errors remained in the final HTTP or `file://` runs.

## 1. What users can now do

- Search every topic and the essay entry with the Search button, `Ctrl/⌘+K` or `/`; results include section context and snippets.
- Follow Previous/Next links through the argument without returning to the menu.
- See visited-topic check marks and 12-topic progress, stored locally and resettable.
- Complete a five-question evidence quiz with immediate, source-linked explanations and a private score.
- Select exactly three reform priorities, write a rationale, and save/copy/download/clear a personal brief.
- Use all controls with pointer, touch or keyboard; no account, analytics or network backend is required.

## 2. Functional test evidence

### Core regression suite — 138/138

The jsdom 29.1.1 harness executes the real HTML and JavaScript. Coverage includes all 13 routes, navigation state, timeline controls, chart bar counts and selectors, tooltips, income comparison, CSV export, balance lens, source filters, methodology notes, click-to-load video controls, theme, mobile menu, link integrity and console/error capture.

### Participation suite — 40/40

Playwright 1.52.0 with Chromium 136 exercised the real page over HTTP and separately through `file://`:

1. Search opens by button, `Ctrl+K` and `/`; 14 entries are browsable; a sleep query ranks Student Well-being first; a result navigates and closes; Escape closes even when a search input contains text.
2. Progress starts at 0/12, marks a visited topic, adds sidebar check marks and resets.
3. Topic pagers generate previous/next links with correct labels and navigation.
4. All five quiz questions advance through correct and incorrect states, running score, final 4/5 test result, source links and retry.
5. Priority selection enforces a maximum of three, renders the live brief and rationale, saves to local storage, restores after reload, downloads the expected `.txt` file and handles clipboard success/fallback.
6. Activity jump buttons scroll without changing the hash route.
7. The direct-file run independently verified search, quiz feedback, priority selection, text download and zero errors.

### Syntax, references and responsive checks

- `node --check` passed for `script.js`, `engagement.js` and `essay.js`.
- All 134 IDs are unique; every `#/route` target exists; all local asset and document references resolve; all external `target="_blank"` links carry `rel="noopener noreferrer"`.
- Responsive sweep at **320, 390, 768, 1024, 1440 and 1920 CSS pixels across all 13 views** produced zero horizontal document overflow.
- Mobile search dialog fits a 390px viewport (measured 352px wide including margins), and the engagement layout collapses without clipped controls.
- No uncaught page errors or `console.error` messages after the final media-permission and responsive corrections.

## 3. Accessibility audit — zero violations

Axe 4.10.2 was injected into every topic and run with WCAG 2.0/2.1 A and AA plus best-practice tags. **Final result: zero violations on all 13 views.**

The audit includes the dynamic search dialog, quiz form and feedback, priority controls and generated brief. Native labels, fieldsets/legends, radio groups, checkboxes, buttons, dialogs, headings, focus states and live regions are used before custom ARIA. Topic progress exposes `progressbar` semantics; visited state is not conveyed by colour alone. Motion remains subject to `prefers-reduced-motion`.

## 4. Failures found and corrected

| Failure | Correction |
|---|---|
| Search ranked the Overview above Student Well-being for “sleep” because only raw body matches were scored | Added section-heading indexing, title/heading weighting and bounded occurrence scoring; retested target queries. |
| First Escape in a populated search input cleared the text but left the dialog open | Added an explicit dialog Escape handler so one press closes search and restores focus. |
| Muted text contrast was below 4.5:1 | Darkened the light-theme `--muted` token to `#595e66`; reran axe on every view. |
| Topic enter animation temporarily blended text opacity and failed contrast checks | Changed the animation to transform-only movement. |
| The engagement guide was a nested complementary landmark | Replaced the `aside` wrapper with a labelled `section`. |
| At 320px, long chart selectors and data tables expanded Private Education and Inequality beyond the viewport | Added zero-minimum grid tracks, bounded selector widths and contained, scrollable data tables. |
| At 768px, the video-source criteria note overflowed its card | Switched the media criteria layout to a column by 900px. |
| YouTube embeds emitted a compute-pressure permissions-policy console message | Scoped the `compute-pressure` allowlist to each video’s `src` origin; final media and full-site error runs were clean. |
| Mobile search could inherit a display-none text label as its only visible-name cue | Added an explicit `aria-label` to the Search button. |

## 5. Academic and privacy boundaries

- Quiz facts reuse the existing verified source database; no new statistic or testimonial was introduced.
- The quiz tests interpretation, not personal opinion. Priority choices are explicitly identified as the user’s own synthesis, not measured policy effects or a simulated forecast.
- There is no fake public poll, invented aggregate score, comment feed, testimonial or remote database.
- No answer is transmitted. Progress and a brief persist only in browser storage; users can download or copy their own brief for submission or discussion.
- Existing policy directions and project recommendations remain labelled inside the priority builder.

## 6. Remaining limitations

- Automated execution covers Chromium, not certified Safari or Firefox behaviour. Standard HTML, CSS and JavaScript are used throughout.
- Axe and keyboard tests do not replace sessions with every assistive technology or with disabled users.
- Videos still require internet access and YouTube availability; the rest of the participation layer works offline and from `file://`.
- Browser storage is device/browser-specific. Clearing site data removes saved progress and briefs, so the download option is provided.

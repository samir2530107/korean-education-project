/* ============================================================
   The Cost of Academic Success — Research Dashboard
   Dependency-free app: hash router, sidebar, theme, charts,
   timeline, tooltips, CSV export and source filters.
   All statistical values are transcribed from the linked
   original releases recorded in research/source-database.md.
   ============================================================ */
(function () {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const SVG_NS = "http://www.w3.org/2000/svg";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function svgNode(name, attributes = {}, text = "") {
    const node = document.createElementNS(SVG_NS, name);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, String(value)));
    if (text !== "") node.textContent = text;
    return node;
  }

  function clearChart(svg) {
    Array.from(svg.children).forEach((child) => {
      const tag = child.tagName.toLowerCase();
      if (tag !== "title" && tag !== "desc") child.remove();
    });
  }

  function formatNumber(value, decimals = 0) {
    return Number(value).toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  /* ================= Theme ================= */
  const THEME_KEY = "kea-dashboard-theme";
  const themeToggle = $("#theme-toggle");
  const themeLabel = $("#theme-label");

  function readStoredTheme() {
    try { return window.localStorage.getItem(THEME_KEY); }
    catch (error) { return null; }
  }

  function writeStoredTheme(theme) {
    try { window.localStorage.setItem(THEME_KEY, theme); }
    catch (error) { /* storage unavailable — theme still applies for this session */ }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeLabel.textContent = isDark ? "Light" : "Dark";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#12151a" : "#f4f2ec");
  }

  const storedTheme = readStoredTheme();
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(storedTheme === "dark" || storedTheme === "light" ? storedTheme : (prefersDark ? "dark" : "light"));

  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    writeStoredTheme(next);
  });

  /* ================= Sidebar (mobile drawer) ================= */
  const menuToggle = $("#menu-toggle");
  const sidebar = $("#sidebar");
  const backdrop = $("#sidebar-backdrop");
  const sidebarClose = $("#sidebar-close");

  function openMenu() {
    document.body.classList.add("menu-open");
    backdrop.hidden = false;
    menuToggle.setAttribute("aria-expanded", "true");
    $(".hamburger-label", menuToggle).textContent = "Close";
  }

  function closeMenu(returnFocus = false) {
    if (!document.body.classList.contains("menu-open")) return;
    document.body.classList.remove("menu-open");
    backdrop.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    $(".hamburger-label", menuToggle).textContent = "Menu";
    if (returnFocus) menuToggle.focus();
  }

  menuToggle.addEventListener("click", () => {
    if (document.body.classList.contains("menu-open")) closeMenu(true);
    else openMenu();
  });
  sidebarClose.addEventListener("click", () => closeMenu(true));
  backdrop.addEventListener("click", () => closeMenu(true));

  const desktopQuery = window.matchMedia("(min-width: 1081px)");
  if (desktopQuery.addEventListener) {
    desktopQuery.addEventListener("change", (event) => { if (event.matches) closeMenu(); });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (document.body.classList.contains("menu-open")) closeMenu(true);
      hideTooltip();
    }
  });

  /* ================= Scroll progress ================= */
  const progress = $("#scroll-progress");
  let progressTicking = false;

  function updateProgress() {
    const available = document.documentElement.scrollHeight - window.innerHeight;
    const percentage = available > 0
      ? Math.min(100, Math.max(0, (window.scrollY / available) * 100))
      : 0;
    progress.style.width = percentage.toFixed(2) + "%";
    progress.setAttribute("aria-valuenow", String(Math.round(percentage)));
    progressTicking = false;
  }

  window.addEventListener("scroll", () => {
    if (!progressTicking) {
      window.requestAnimationFrame(updateProgress);
      progressTicking = true;
    }
  }, { passive: true });
  window.addEventListener("resize", updateProgress);

  /* ================= Chart tooltip ================= */
  const tooltip = $("#chart-tooltip");
  let tooltipVisible = false;

  function positionTooltip(clientX, clientY) {
    if (!tooltipVisible) return;
    const offset = 15;
    const width = tooltip.offsetWidth;
    const height = tooltip.offsetHeight;
    let left = clientX + offset;
    let top = clientY + offset;
    if (left + width > window.innerWidth - 10) left = clientX - width - offset;
    if (top + height > window.innerHeight - 10) top = clientY - height - offset;
    tooltip.style.left = Math.max(10, left) + "px";
    tooltip.style.top = Math.max(10, top) + "px";
  }

  function showTooltip(html, clientX, clientY) {
    tooltip.innerHTML = html;
    tooltip.hidden = false;
    tooltipVisible = true;
    positionTooltip(clientX, clientY);
  }

  function hideTooltip() {
    tooltip.hidden = true;
    tooltipVisible = false;
  }

  function bindTooltip(node, html) {
    node.setAttribute("tabindex", "0");
    node.setAttribute("role", "img");
    node.setAttribute("aria-label", html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());
    node.classList.add("bar");

    node.addEventListener("mouseenter", (event) => showTooltip(html, event.clientX, event.clientY));
    node.addEventListener("mousemove", (event) => positionTooltip(event.clientX, event.clientY));
    node.addEventListener("mouseleave", hideTooltip);
    node.addEventListener("focus", () => {
      const rect = node.getBoundingClientRect();
      showTooltip(html, rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
    node.addEventListener("blur", hideTooltip);
    node.addEventListener("click", (event) => {
      event.stopPropagation();
      if (tooltipVisible) hideTooltip();
      else {
        const rect = node.getBoundingClientRect();
        showTooltip(html, rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    });
  }

  document.addEventListener("click", hideTooltip);
  window.addEventListener("scroll", hideTooltip, { passive: true });

  /* ================= Router ================= */
  const views = $$(".view");
  const navLinks = $$("#sidebar-nav a[data-nav]");
  const topbarTitle = $("#topbar-title");
  const topbarEyebrow = $("#topbar-eyebrow");
  const BASE_TITLE = "The Cost of Academic Success — Research Dashboard";

  function normaliseHash(hash) {
    let value = (hash || "").replace(/^#\/?/, "").trim();
    if (!value) return "overview";
    const valid = views.some((view) => view.dataset.view === value);
    return valid ? value : "overview";
  }

  function showView(name, options = {}) {
    let shown = null;
    views.forEach((view) => {
      const isTarget = view.dataset.view === name;
      view.hidden = !isTarget;
      if (isTarget) shown = view;
    });
    if (!shown) return;

    navLinks.forEach((link) => {
      const current = link.dataset.nav === name;
      if (current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    topbarTitle.textContent = shown.dataset.title || "Dashboard";
    topbarEyebrow.textContent = shown.dataset.eyebrow || "The Cost of Academic Success";
    document.title = name === "overview"
      ? BASE_TITLE
      : `${shown.dataset.title} — ${BASE_TITLE}`;

    closeMenu();
    hideTooltip();

    if (options.focus !== false) {
      const heading = $("h2", shown);
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
        if (heading && !reduceMotion.matches) {
          if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
          heading.focus({ preventScroll: true });
        }
      });
    }
    updateProgress();
  }

  function routeFromHash() {
    showView(normaliseHash(window.location.hash), { focus: false });
  }

  window.addEventListener("hashchange", routeFromHash);
  routeFromHash();

  /* ================= Timeline ================= */
  const timelineEvents = [
    {
      year: "1968",
      kicker: "Equalising access",
      title: "No Middle School Entrance Exam Policy",
      description: "The Ministry of Education proposed eliminating middle-school entrance examinations to normalise elementary education, reduce school disparities and lessen families’ shadow-education burdens. Implementation began in Seoul in 1969 and reached nationwide coverage in 1971.",
      source: "https://doi.org/10.1007/s12564-009-9064-6",
      sourceLabel: "Source · Lee, Lee & Jang (2010)"
    },
    {
      year: "1973",
      kicker: "Equalising access",
      title: "High School Equalization Policy proposed",
      description: "The policy eliminated high-school entrance examinations and introduced random assignment within residential areas. It addressed hierarchy among secondary schools, but competition for selective universities—and the shadow education surrounding it—remained.",
      source: "https://doi.org/10.1007/s12564-009-9064-6",
      sourceLabel: "Source · Lee, Lee & Jang (2010)"
    },
    {
      year: "1980",
      kicker: "Prohibition and its limits",
      title: "The 7.30 Educational Reform Measure",
      description: "The government sought control over shadow education, prohibited school teachers and college students from earning money through private tutoring, reorganised college-entrance screening and established educational broadcasting. Tutoring continued secretly, revealing the limits of prohibition.",
      source: "https://doi.org/10.1007/s12564-009-9064-6",
      sourceLabel: "Source · Lee, Lee & Jang (2010)"
    },
    {
      year: "2000",
      kicker: "A constitutional turning point",
      title: "Key tutoring prohibitions struck down",
      description: "The Constitutional Court declared key provisions prohibiting high-school students’ cram-school attendance and punishing high-cost supplementary tutoring unconstitutional. Policy increasingly turned toward public-education quality and alternative provision.",
      source: "https://doi.org/10.1007/s12564-009-9064-6",
      sourceLabel: "Source · Lee, Lee & Jang (2010)"
    },
    {
      year: "2023",
      kicker: "Policy intentions",
      title: "A new private-education reduction plan",
      description: "The Ministry of Education proposed removing curriculum-external “killer questions,” fair CSAT monitoring, greater teacher involvement, free EBS provision, expanded public after-school and childcare programmes, and action against private-education cartels. These are intended measures, not independently demonstrated effects.",
      source: "https://english.moe.go.kr/boardCnts/viewRenewal.do?m=0202&s=english&page=19&boardID=265&boardSeq=95529&lev=0&opType=N",
      sourceLabel: "Source · Ministry of Education (2023)"
    },
    {
      year: "2024",
      kicker: "Record aggregate expenditure",
      title: "Private education reaches 29.2 trillion won",
      description: "Total expenditure rose 7.7% to a record 29.2 trillion won. Participation reached 80.0%, weekly participation averaged 7.6 hours per student and monthly spending reached 474,000 won per student. The represented student population fell 1.5% to 5.13 million, so rising expenditure was not simply a story of enrolment growth.",
      source: "https://mods.go.kr/board.es?mid=a20111020000&bid=11758&act=view&list_no=436035&tag=&nPage=1&ref_bid=",
      sourceLabel: "Source · Statistics Korea (2025 release)"
    },
    {
      year: "2025",
      kicker: "Decline, not disappearance",
      title: "Participation falls; spending per participant peaks",
      description: "Total expenditure fell 5.7% to 27.5 trillion won and participation fell to 75.7%. Yet monthly spending per participating student rose 2.0% to a record 604,000 won. The highest income group spent 662,000 won per student monthly, compared with 192,000 won in the lowest group.",
      source: "https://mods.go.kr/board.es?act=view&bid=11758&list_no=444220&mid=a20111020000",
      sourceLabel: "Source · Ministry of Data and Statistics (2026 release)"
    }
  ];

  const timelineYears = $("#timeline-years");
  const timelinePanel = $("#timeline-panel");
  const previousButton = $("#timeline-prev");
  const nextButton = $("#timeline-next");
  let timelineIndex = 0;

  timelineEvents.forEach((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.id = "timeline-tab-" + index;
    button.textContent = item.year;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", "timeline-panel");
    button.setAttribute("aria-selected", index === 0 ? "true" : "false");
    button.tabIndex = index === 0 ? 0 : -1;
    button.addEventListener("click", () => renderTimeline(index));
    timelineYears.appendChild(button);
  });

  function renderTimeline(index, moveFocus = false) {
    timelineIndex = Math.max(0, Math.min(index, timelineEvents.length - 1));
    const item = timelineEvents[timelineIndex];
    $("#timeline-year").textContent = item.year;
    $("#timeline-kicker").textContent = item.kicker;
    $("#timeline-event-title").textContent = item.title;
    $("#timeline-description").textContent = item.description;
    const source = $("#timeline-source");
    source.href = item.source;
    source.textContent = item.sourceLabel + " ↗";
    $("#timeline-count").textContent =
      String(timelineIndex + 1).padStart(2, "0") + " / " + String(timelineEvents.length).padStart(2, "0");
    timelinePanel.setAttribute("aria-labelledby", "timeline-tab-" + timelineIndex);

    $$("button", timelineYears).forEach((button, buttonIndex) => {
      const selected = buttonIndex === timelineIndex;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) button.focus();
    });

    previousButton.disabled = timelineIndex === 0;
    nextButton.disabled = timelineIndex === timelineEvents.length - 1;
  }

  previousButton.addEventListener("click", () => renderTimeline(timelineIndex - 1, true));
  nextButton.addEventListener("click", () => renderTimeline(timelineIndex + 1, true));

  timelineYears.addEventListener("keydown", (event) => {
    let nextIndex = null;
    if (event.key === "ArrowRight") nextIndex = Math.min(timelineIndex + 1, timelineEvents.length - 1);
    if (event.key === "ArrowLeft") nextIndex = Math.max(timelineIndex - 1, 0);
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = timelineEvents.length - 1;
    if (nextIndex !== null) {
      event.preventDefault();
      renderTimeline(nextIndex, true);
    }
  });

  renderTimeline(0);

  /* ================= Figure 1: PISA 2022 ================= */
  const pisaData = [
    { subject: "Mathematics", korea: 527, oecd: 472 },
    { subject: "Reading", korea: 515, oecd: 476 },
    { subject: "Science", korea: 528, oecd: 485 }
  ];

  function drawPisaChart() {
    const svg = $("#pisa-chart");
    clearChart(svg);
    svg.setAttribute("role", "group");

    const width = 620;
    const height = 360;
    const margin = { top: 38, right: 18, bottom: 57, left: 48 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const baseline = margin.top + plotHeight;
    const yMax = 600;
    const y = (value) => baseline - (value / yMax) * plotHeight;

    for (let tick = 0; tick <= 600; tick += 100) {
      svg.appendChild(svgNode("line", {
        x1: margin.left, y1: y(tick), x2: width - margin.right, y2: y(tick),
        class: tick === 0 ? "axis-line" : "grid-line"
      }));
      svg.appendChild(svgNode("text", {
        x: margin.left - 9, y: y(tick) + 4, "text-anchor": "end", class: "axis-label"
      }, String(tick)));
    }

    svg.appendChild(svgNode("rect", { x: 386, y: 8, width: 11, height: 11, class: "korea-bar" }));
    svg.appendChild(svgNode("text", { x: 403, y: 18, class: "axis-label" }, "Korea"));
    svg.appendChild(svgNode("rect", { x: 470, y: 8, width: 11, height: 11, class: "oecd-bar" }));
    svg.appendChild(svgNode("text", { x: 487, y: 18, class: "axis-label" }, "OECD avg."));

    const groupWidth = plotWidth / pisaData.length;
    const barWidth = 46;

    pisaData.forEach((item, index) => {
      const centre = margin.left + groupWidth * index + groupWidth / 2;
      const koreaX = centre - barWidth - 5;
      const oecdX = centre + 5;
      const koreaY = y(item.korea);
      const oecdY = y(item.oecd);

      const koreaBar = svgNode("rect", {
        x: koreaX, y: koreaY, width: barWidth, height: baseline - koreaY,
        class: "korea-bar", "aria-label": `Korea ${item.subject}: ${item.korea} PISA points`
      });
      bindTooltip(koreaBar, `<strong>${item.korea} score points</strong>Korea · ${item.subject}<br>PISA 2022 · 15-year-olds`);
      svg.appendChild(koreaBar);

      const oecdBar = svgNode("rect", {
        x: oecdX, y: oecdY, width: barWidth, height: baseline - oecdY,
        class: "oecd-bar", "aria-label": `OECD average ${item.subject}: ${item.oecd} PISA points`
      });
      bindTooltip(oecdBar, `<strong>${item.oecd} score points</strong>OECD average · ${item.subject}<br>PISA 2022 · 15-year-olds`);
      svg.appendChild(oecdBar);

      svg.appendChild(svgNode("text", { x: koreaX + barWidth / 2, y: koreaY - 8, "text-anchor": "middle", class: "value-label" }, String(item.korea)));
      svg.appendChild(svgNode("text", { x: oecdX + barWidth / 2, y: oecdY - 8, "text-anchor": "middle", class: "value-label" }, String(item.oecd)));
      svg.appendChild(svgNode("text", { x: centre, y: baseline + 28, "text-anchor": "middle", class: "bar-label" }, item.subject));
    });

    svg.appendChild(svgNode("text", { x: 8, y: 15, class: "axis-label" }, "Score points"));
  }

  /* ================= Figure 2: private education ================= */
  const privateMetrics = {
    total: {
      label: "Total expenditure",
      values: { 2024: 29.2, 2025: 27.5 },
      max: 32,
      ticks: [0, 8, 16, 24, 32],
      decimals: 1,
      display: (value) => formatNumber(value, 1) + " tn won",
      axis: (value) => formatNumber(value, 0),
      unit: "trillion won",
      method: "Total annual private-education expenditure, trillion won. “Private education” includes academies, individual/group tutoring, online instruction and other paid learning — not hagwon attendance alone.",
      readout: "Total expenditure fell from 29.2 trillion won in 2024 to 27.5 trillion won in 2025 (−1.7 trillion won, −5.7%)."
    },
    participation: {
      label: "Participation rate",
      values: { 2024: 80.0, 2025: 75.7 },
      max: 100,
      ticks: [0, 25, 50, 75, 100],
      decimals: 1,
      display: (value) => formatNumber(value, 1) + "%",
      axis: (value) => formatNumber(value, 0) + "%",
      unit: "percent of students",
      method: "Share of elementary, middle and high-school students participating in any surveyed form of private education during the reference period.",
      readout: "Participation fell from 80.0% in 2024 to 75.7% in 2025, a decline of 4.3 percentage points."
    },
    hours: {
      label: "Weekly participation hours",
      values: { 2024: 7.6, 2025: 7.1 },
      max: 8,
      ticks: [0, 2, 4, 6, 8],
      decimals: 1,
      display: (value) => formatNumber(value, 1) + " hours",
      axis: (value) => formatNumber(value, 0),
      unit: "hours per student per week",
      method: "Average weekly private-education participation hours across all students in scope, including students with zero hours — not only participants.",
      readout: "Average weekly participation was 7.6 hours per student in 2024 and 7.1 hours in 2025."
    },
    perStudent: {
      label: "Monthly spend per student",
      values: { 2024: 474, 2025: 458 },
      max: 600,
      ticks: [0, 150, 300, 450, 600],
      decimals: 0,
      display: (value) => formatNumber(value, 0) + ",000 won",
      axis: (value) => formatNumber(value, 0),
      unit: "thousand won per student per month",
      method: "Average monthly private-education expenditure per student, including students with no private-education spending.",
      readout: "Monthly spending per student fell 3.5%, from 474,000 won in 2024 to 458,000 won in 2025."
    },
    perParticipant: {
      label: "Monthly spend per participant",
      values: { 2024: 592, 2025: 604 },
      max: 700,
      ticks: [0, 100, 200, 300, 400, 500, 600, 700],
      decimals: 0,
      display: (value) => formatNumber(value, 0) + ",000 won",
      axis: (value) => formatNumber(value, 0),
      unit: "thousand won per participating student per month",
      method: "Average monthly private-education expenditure among participating students only. This measure can rise even when aggregate expenditure and participation fall.",
      readout: "Monthly spending per participating student rose 2.0%, from 592,000 won in 2024 to a record 604,000 won in 2025."
    }
  };

  const privateMetricSelect = $("#private-metric");
  const privateYearSelect = $("#private-year");

  function drawPrivateChart() {
    const metric = privateMetrics[privateMetricSelect.value];
    const yearView = privateYearSelect.value;
    const years = yearView === "compare" ? [2024, 2025] : [Number(yearView)];
    const svg = $("#private-chart");
    clearChart(svg);
    svg.setAttribute("role", "group");
    $("#private-svg-desc").textContent =
      `${metric.label}, ${years.join(" and ")}. ${years.map((year) => `${year}: ${metric.display(metric.values[year])}`).join("; ")}.`;

    const width = 620;
    const height = 330;
    const margin = { top: 38, right: 25, bottom: 55, left: 62 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const baseline = margin.top + plotHeight;
    const y = (value) => baseline - (value / metric.max) * plotHeight;

    metric.ticks.forEach((tick) => {
      svg.appendChild(svgNode("line", {
        x1: margin.left, y1: y(tick), x2: width - margin.right, y2: y(tick),
        class: tick === 0 ? "axis-line" : "grid-line"
      }));
      svg.appendChild(svgNode("text", {
        x: margin.left - 10, y: y(tick) + 4, "text-anchor": "end", class: "axis-label"
      }, metric.axis(tick)));
    });

    const slotWidth = plotWidth / years.length;
    const barWidth = years.length === 1 ? 110 : 88;

    years.forEach((year, index) => {
      const value = metric.values[year];
      const centre = margin.left + slotWidth * index + slotWidth / 2;
      const barY = y(value);
      const bar = svgNode("rect", {
        x: centre - barWidth / 2, y: barY, width: barWidth, height: Math.max(1, baseline - barY),
        class: "year-" + year, "aria-label": `${year} ${metric.label}: ${metric.display(value)}`
      });
      bindTooltip(bar, `<strong>${metric.display(value)}</strong>${metric.label} · ${year}<br>${metric.unit}`);
      svg.appendChild(bar);
      svg.appendChild(svgNode("text", {
        x: centre, y: Math.max(22, barY - 9), "text-anchor": "middle", class: "value-label"
      }, metric.decimals ? formatNumber(value, metric.decimals) : formatNumber(value, 0)));
      svg.appendChild(svgNode("text", {
        x: centre, y: baseline + 29, "text-anchor": "middle", class: "bar-label"
      }, String(year)));
    });

    svg.appendChild(svgNode("text", { x: 7, y: 16, class: "axis-label" }, metric.unit));
    $("#private-readout").textContent = yearView === "compare"
      ? metric.readout
      : `${years[0]} · ${metric.label}: ${metric.display(metric.values[years[0]])}. ${metric.unit}.`;
    $("#private-method").innerHTML =
      `<strong>Indicator:</strong> ${metric.method} Population: elementary, middle and high-school students in South Korea.`;
  }

  privateMetricSelect.addEventListener("change", drawPrivateChart);
  privateYearSelect.addEventListener("change", drawPrivateChart);

  /* ================= Figure 2b: participation by school level (2024) ================= */
  const levelData = [
    { level: "Elementary", value: 87.7 },
    { level: "Middle", value: 78.0 },
    { level: "High school", value: 67.3 }
  ];

  function drawLevelChart() {
    const svg = $("#level-chart");
    clearChart(svg);
    svg.setAttribute("role", "group");

    const width = 620;
    const height = 260;
    const margin = { top: 30, right: 20, bottom: 46, left: 48 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const baseline = margin.top + plotHeight;
    const yMax = 100;
    const y = (value) => baseline - (value / yMax) * plotHeight;

    [0, 25, 50, 75, 100].forEach((tick) => {
      svg.appendChild(svgNode("line", {
        x1: margin.left, y1: y(tick), x2: width - margin.right, y2: y(tick),
        class: tick === 0 ? "axis-line" : "grid-line"
      }));
      svg.appendChild(svgNode("text", {
        x: margin.left - 9, y: y(tick) + 4, "text-anchor": "end", class: "axis-label"
      }, tick + "%"));
    });

    const slotWidth = plotWidth / levelData.length;
    const barWidth = 84;

    levelData.forEach((item, index) => {
      const centre = margin.left + slotWidth * index + slotWidth / 2;
      const barY = y(item.value);
      const bar = svgNode("rect", {
        x: centre - barWidth / 2, y: barY, width: barWidth, height: baseline - barY,
        class: "level-bar", "aria-label": `${item.level}: ${item.value}% participation in private education, 2024`
      });
      bindTooltip(bar, `<strong>${formatNumber(item.value, 1)}%</strong>${item.level} students · 2024<br>Participation in any private education`);
      svg.appendChild(bar);
      svg.appendChild(svgNode("text", {
        x: centre, y: barY - 8, "text-anchor": "middle", class: "value-label"
      }, formatNumber(item.value, 1) + "%"));
      svg.appendChild(svgNode("text", {
        x: centre, y: baseline + 26, "text-anchor": "middle", class: "bar-label"
      }, item.level));
    });

    svg.appendChild(svgNode("text", { x: 6, y: 14, class: "axis-label" }, "Percent participating"));
  }

  /* ================= Figure 3: well-being (KDCA 2025) ================= */
  const wellbeingData = [
    { indicator: "High stress", short: "Perceived high stress", boys: 32.9, girls: 50.3, note: "Usually feel “a lot” or “very much” stress" },
    { indicator: "Depressive symptoms", short: "Depressive symptoms", boys: 21.7, girls: 29.9, note: "≥2 weeks, disrupting daily life, past 12 months" },
    { indicator: "Sleep sufficient", short: "Subjective sleep sufficiency", boys: 28.3, girls: 16.9, note: "Consider own sleep sufficient" }
  ];

  function drawWellbeingChart() {
    const svg = $("#wellbeing-chart");
    clearChart(svg);
    svg.setAttribute("role", "group");

    const width = 620;
    const height = 360;
    const margin = { top: 38, right: 18, bottom: 74, left: 46 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const baseline = margin.top + plotHeight;
    const yMax = 60;
    const y = (value) => baseline - (value / yMax) * plotHeight;

    for (let tick = 0; tick <= 60; tick += 15) {
      svg.appendChild(svgNode("line", {
        x1: margin.left, y1: y(tick), x2: width - margin.right, y2: y(tick),
        class: tick === 0 ? "axis-line" : "grid-line"
      }));
      svg.appendChild(svgNode("text", {
        x: margin.left - 9, y: y(tick) + 4, "text-anchor": "end", class: "axis-label"
      }, tick + "%"));
    }

    svg.appendChild(svgNode("rect", { x: 392, y: 8, width: 11, height: 11, class: "boys-bar" }));
    svg.appendChild(svgNode("text", { x: 409, y: 18, class: "axis-label" }, "Boys"));
    svg.appendChild(svgNode("rect", { x: 456, y: 8, width: 11, height: 11, class: "girls-bar" }));
    svg.appendChild(svgNode("text", { x: 473, y: 18, class: "axis-label" }, "Girls"));

    const groupWidth = plotWidth / wellbeingData.length;
    const barWidth = 44;

    wellbeingData.forEach((item, index) => {
      const centre = margin.left + groupWidth * index + groupWidth / 2;
      const boysX = centre - barWidth - 4;
      const girlsX = centre + 4;

      [["boys", item.boys, boysX], ["girls", item.girls, girlsX]].forEach(([sex, value, x]) => {
        const barY = y(value);
        const bar = svgNode("rect", {
          x, y: barY, width: barWidth, height: baseline - barY,
          class: sex + "-bar", "aria-label": `${sex === "boys" ? "Boys" : "Girls"} — ${item.short}: ${value}%`
        });
        bindTooltip(bar, `<strong>${formatNumber(value, 1)}%</strong>${sex === "boys" ? "Boys" : "Girls"} · ${item.short}<br>${item.note}<br>KYRBS 2025 · self-report`);
        svg.appendChild(bar);
        svg.appendChild(svgNode("text", {
          x: x + barWidth / 2, y: barY - 8, "text-anchor": "middle", class: "value-label"
        }, formatNumber(value, 1)));
      });

      const label = svgNode("text", {
        x: centre, y: baseline + 26, "text-anchor": "middle", class: "bar-label"
      }, item.indicator);
      svg.appendChild(label);
      svg.appendChild(svgNode("text", {
        x: centre, y: baseline + 45, "text-anchor": "middle", class: "axis-label"
      }, "KDCA 2025"));
    });

    svg.appendChild(svgNode("text", { x: 6, y: 15, class: "axis-label" }, "Percent of students"));
  }

  /* ================= Figure 4: income comparison ================= */
  const incomeData = {
    2024: {
      spending: { high: 676, low: 205 },
      participation: { high: 87.6, low: 58.1 }
    },
    2025: {
      spending: { high: 662, low: 192 },
      participation: { high: 84.9, low: 52.8 }
    }
  };
  let incomeYear = 2025;
  const incomeMetricSelect = $("#income-metric");

  function drawIncomeChart() {
    const metricName = incomeMetricSelect.value;
    const values = incomeData[incomeYear][metricName];
    const isSpending = metricName === "spending";
    const svg = $("#income-chart");
    clearChart(svg);
    svg.setAttribute("role", "group");

    const width = 650;
    const height = 340;
    const margin = { top: 32, right: 65, bottom: 50, left: 156 };
    const plotWidth = width - margin.left - margin.right;
    const max = isSpending ? 750 : 100;
    const ticks = isSpending ? [0, 150, 300, 450, 600, 750] : [0, 25, 50, 75, 100];
    const x = (value) => margin.left + (value / max) * plotWidth;
    const display = (value) => isSpending ? formatNumber(value, 0) + ",000 won" : formatNumber(value, 1) + "%";

    ticks.forEach((tick) => {
      svg.appendChild(svgNode("line", {
        x1: x(tick), y1: margin.top, x2: x(tick), y2: height - margin.bottom,
        class: tick === 0 ? "axis-line" : "grid-line"
      }));
      svg.appendChild(svgNode("text", {
        x: x(tick), y: height - margin.bottom + 25, "text-anchor": "middle", class: "axis-label"
      }, isSpending ? formatNumber(tick, 0) : formatNumber(tick, 0) + "%"));
    });

    const rows = [
      { key: "high", label: "≥ 8 million won", className: "high-income", y: 73 },
      { key: "low", label: "< 3 million won", className: "low-income", y: 193 }
    ];

    rows.forEach((row) => {
      const value = values[row.key];
      const barHeight = 62;
      svg.appendChild(svgNode("text", {
        x: margin.left - 16, y: row.y + 24, "text-anchor": "end", class: "bar-label"
      }, row.label));
      svg.appendChild(svgNode("text", {
        x: margin.left - 16, y: row.y + 43, "text-anchor": "end", class: "axis-label"
      }, "monthly household income"));
      const bar = svgNode("rect", {
        x: margin.left, y: row.y, width: Math.max(2, x(value) - margin.left), height: barHeight,
        class: row.className, "aria-label": `${row.label} monthly household income: ${display(value)}`
      });
      bindTooltip(bar, `<strong>${display(value)}</strong>${row.label} monthly income<br>${isSpending ? "Monthly private-education spend per student" : "Private-education participation rate"} · ${incomeYear}`);
      svg.appendChild(bar);
      const labelInside = value >= max * 0.85;
      svg.appendChild(svgNode("text", {
        x: labelInside ? x(value) - 10 : x(value) + 10,
        y: row.y + 39,
        "text-anchor": labelInside ? "end" : "start",
        class: labelInside ? "value-label value-inside" : "value-label"
      }, display(value)));
    });

    svg.appendChild(svgNode("text", { x: margin.left, y: 18, class: "axis-label" },
      isSpending ? "Thousand won per student per month" : "Percent participating"));

    $("#income-svg-desc").textContent =
      `${incomeYear} ${isSpending ? "monthly private-education spending per student" : "private-education participation"}. Households earning at least 8 million won monthly: ${display(values.high)}. Households earning less than 3 million won monthly: ${display(values.low)}.`;
    $("#income-heading-year").textContent = String(incomeYear);

    const ratio = values.high / values.low;
    const gap = values.high - values.low;
    $("#income-ratio").textContent = isSpending ? ratio.toFixed(1) + "×" : gap.toFixed(1) + " pp";
    $("#income-ratio-label").textContent = isSpending
      ? "monthly spending per student in the highest income group"
      : "percentage-point participation gap between income groups";

    $("#income-method").innerHTML = isSpending
      ? `<strong>Indicator:</strong> Average monthly private-education expenditure per student, thousand won, ${incomeYear}. Expenditure is averaged across all students in each income group, not only participants. Income bands are nominal and not adjusted for household size.`
      : `<strong>Indicator:</strong> Private-education participation rate, percent of students in each household-income group, ${incomeYear}. Income bands are nominal and not adjusted for household size.`;

    const source = $("#income-source");
    if (incomeYear === 2025) {
      source.href = "https://mods.go.kr/board.es?act=view&bid=11758&list_no=444220&mid=a20111020000";
      source.textContent = "Ministry of Data and Statistics, 2025 survey (S4), Table 11 ↗";
    } else {
      source.href = "https://mods.go.kr/board.es?mid=a20111020000&bid=11758&act=view&list_no=436035&tag=&nPage=1&ref_bid=";
      source.textContent = "Statistics Korea, 2024 survey (S3), Table 11 ↗";
    }
  }

  $$("button[data-income-year]").forEach((button) => {
    button.addEventListener("click", () => {
      incomeYear = Number(button.dataset.incomeYear);
      $$("button[data-income-year]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      drawIncomeChart();
    });
  });
  incomeMetricSelect.addEventListener("change", drawIncomeChart);

  /* Draw all charts (SVG viewBox scaling means hidden views draw safely). */
  drawPisaChart();
  drawPrivateChart();
  drawLevelChart();
  drawWellbeingChart();
  drawIncomeChart();

  /* ================= Click-to-load videos ================= */
  /* No YouTube iframe or network request exists before the user's click. */
  $$(".video-load").forEach((button) => {
    button.addEventListener("click", () => {
      const videoId = button.dataset.videoId || "";
      if (!/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) return;
      const iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(videoId);
      iframe.title = button.dataset.videoTitle || "Sourced YouTube video";
      iframe.loading = "lazy";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; compute-pressure 'src'";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allowFullscreen = true;
      button.replaceWith(iframe);
    });
  });

  /* ================= CSV export ================= */
  const toast = $("#toast");
  let toastTimer;

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("visible");
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3500);
  }

  $("#download-data").addEventListener("click", () => {
    const rows = [["Indicator", "Year", "Value", "Unit", "Population", "Original source"]];
    Object.entries(privateMetrics).forEach(([key, metric]) => {
      [2024, 2025].forEach((year) => {
        rows.push([
          metric.label,
          year,
          metric.values[year],
          metric.unit,
          "Elementary, middle and high-school students, South Korea",
          year === 2024
            ? "Statistics Korea, 2024 Private Education Expenditures Survey"
            : "Ministry of Data and Statistics, 2025 Private Education Expenditures Survey"
        ]);
      });
    });
    levelData.forEach((item) => {
      rows.push([
        "Participation rate by school level — " + item.level,
        2024,
        item.value,
        "percent of students",
        item.level + " students, South Korea",
        "Statistics Korea, 2024 Private Education Expenditures Survey"
      ]);
    });
    Object.entries(incomeData).forEach(([year, metrics]) => {
      Object.entries(metrics).forEach(([metricName, values]) => {
        rows.push([
          metricName === "spending" ? "Monthly spend per student — high income (≥8m won)" : "Participation rate — high income (≥8m won)",
          year, values.high,
          metricName === "spending" ? "thousand won per student per month" : "percent of students",
          "Households earning ≥8 million won monthly",
          year === "2024" ? "Statistics Korea, 2024 survey, Table 11" : "Ministry of Data and Statistics, 2025 survey, Table 11"
        ]);
        rows.push([
          metricName === "spending" ? "Monthly spend per student — low income (<3m won)" : "Participation rate — low income (<3m won)",
          year, values.low,
          metricName === "spending" ? "thousand won per student per month" : "percent of students",
          "Households earning <3 million won monthly",
          year === "2024" ? "Statistics Korea, 2024 survey, Table 11" : "Ministry of Data and Statistics, 2025 survey, Table 11"
        ]);
      });
    });
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "south-korea-private-education-verified-data.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Verified chart data downloaded as CSV.");
  });

  /* ================= Balance sheet ================= */
  const balanceGrid = $("#balance-grid");
  const balanceSummary = $("#balance-summary");
  const balanceMessages = {
    compare: "Comparing the strongest evidence on both sides: high performance and belonging coexist with low life satisfaction for a substantial minority.",
    achievement: "Achievement lens: Korea combines high average performance, broad baseline proficiency and the OECD’s highest tertiary-attainment rate among young adults.",
    wellbeing: "Well-being lens: stress, low life satisfaction and unequal preparation remain visible even when the achievement record is strong."
  };

  $$("button[data-balance]").forEach((button) => {
    button.addEventListener("click", () => {
      const view = button.dataset.balance;
      balanceGrid.dataset.emphasis = view;
      balanceSummary.textContent = balanceMessages[view];
      $$("button[data-balance]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    });
  });

  /* ================= Source filters & notes ================= */
  const sourceItems = $$("#works-cited li");
  const filterStatus = $("#filter-status");
  const TOTAL_SOURCES = sourceItems.length;

  $$("button[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      let visible = 0;
      sourceItems.forEach((item) => {
        const show = filter === "all" || item.dataset.sourceType === filter;
        item.hidden = !show;
        if (show) visible += 1;
      });
      $$("button[data-filter]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      filterStatus.textContent =
        `Showing ${visible} of ${TOTAL_SOURCES} sources${filter === "all" ? "." : " in this category."}`;
    });
  });

  const notesButton = $("#toggle-notes");
  const methodNotes = $$("#methodology-notes details");

  function updateNotesButton() {
    const allOpen = methodNotes.every((detail) => detail.open);
    notesButton.setAttribute("aria-expanded", String(allOpen));
    notesButton.textContent = allOpen ? "Collapse research notes" : "Expand research notes";
  }

  notesButton.addEventListener("click", () => {
    const shouldOpen = !methodNotes.every((detail) => detail.open);
    methodNotes.forEach((detail) => { detail.open = shouldOpen; });
    updateNotesButton();
  });
  methodNotes.forEach((detail) => detail.addEventListener("toggle", updateNotesButton));

  /* ================= Redraw on resize ================= */
  let resizeTimer;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      drawPisaChart();
      drawPrivateChart();
      drawLevelChart();
      drawWellbeingChart();
      drawIncomeChart();
    }, 180);
  });

  /* Initial progress + theme-safe first paint */
  updateProgress();
}());

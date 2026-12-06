/* ============================================================
   The Cost of Academic Success — Participation layer
   Search, learning progress, topic paging, evidence quiz and
   a private, downloadable reform-priority brief.
   No accounts, analytics, network calls or server dependency.
   ============================================================ */
(function () {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function cleanText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function readStore(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  function removeStore(key) {
    try { window.localStorage.removeItem(key); } catch (error) { /* no-op */ }
  }

  let toastTimer;
  function notify(message) {
    const toast = $("#toast");
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("visible");
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3400);
  }

  function currentViewName() {
    const raw = window.location.hash.replace(/^#\/?/, "").trim();
    const valid = $$(".view").some((view) => view.dataset.view === raw);
    return valid ? raw : "overview";
  }

  /* ================= Exploration progress ================= */
  const PROGRESS_KEY = "kea-exploration-v1";
  const trackableViews = [
    "question", "history", "achievement", "private", "wellbeing",
    "inequality", "balance", "reform", "media", "conclusion",
    "engage", "sources"
  ];
  const storedProgress = readStore(PROGRESS_KEY, []);
  const visited = new Set(
    Array.isArray(storedProgress)
      ? storedProgress.filter((name) => trackableViews.includes(name))
      : []
  );

  function renderProgress() {
    const count = visited.size;
    const countNode = $("#explore-count");
    const bar = $("#explore-bar");
    const meter = $("#exploration-progress");
    const status = $("#explore-status");
    const reset = $("#reset-progress");
    if (!countNode || !bar || !meter || !status || !reset) return;

    countNode.textContent = `${count} / ${trackableViews.length}`;
    bar.style.width = `${Math.round((count / trackableViews.length) * 100)}%`;
    meter.setAttribute("aria-valuenow", String(count));
    meter.setAttribute("aria-valuetext", `${count} of ${trackableViews.length} topics explored`);
    status.textContent =
      count === 0 ? "Visit topics to track your progress." :
      count < 4 ? "A good start — follow the topic links." :
      count < 8 ? "You’re building a broad evidence base." :
      count < 12 ? "Nearly there — include Your Turn and Sources." :
      "All topics explored. Your turn to make the argument.";
    reset.hidden = count === 0;

    $$("#sidebar-nav a[data-nav]").forEach((link) => {
      const isVisited = visited.has(link.dataset.nav);
      link.classList.toggle("is-visited", isVisited);
      if (isVisited) link.setAttribute("data-visited", "true");
      else link.removeAttribute("data-visited");
    });
  }

  function markVisited(name) {
    if (!trackableViews.includes(name)) {
      renderProgress();
      return;
    }
    if (!visited.has(name)) {
      visited.add(name);
      writeStore(PROGRESS_KEY, Array.from(visited));
    }
    renderProgress();
  }

  window.addEventListener("hashchange", () => markVisited(currentViewName()));
  $("#reset-progress").addEventListener("click", () => {
    visited.clear();
    removeStore(PROGRESS_KEY);
    renderProgress();
    notify("Exploration progress reset. Your next topic will start a new trail.");
  });
  renderProgress();
  markVisited(currentViewName());

  /* ================= Previous / next topic pager ================= */
  const sequence = [
    { name: "overview", label: "Overview" },
    { name: "question", label: "Research Question" },
    { name: "history", label: "History & Culture" },
    { name: "achievement", label: "Academic Achievement" },
    { name: "private", label: "Private Education" },
    { name: "wellbeing", label: "Student Well-being" },
    { name: "inequality", label: "Inequality" },
    { name: "balance", label: "Balance Sheet" },
    { name: "reform", label: "Reform & Policy" },
    { name: "media", label: "Video Evidence" },
    { name: "conclusion", label: "Conclusion" },
    { name: "engage", label: "Your Turn" },
    { name: "sources", label: "Sources & Method" }
  ];

  trackableViews.forEach((name) => {
    const view = $("#view-" + name);
    const index = sequence.findIndex((item) => item.name === name);
    if (!view || index < 0) return;
    const previous = sequence[index - 1];
    const next = index < sequence.length - 1 ? sequence[index + 1] : sequence[0];

    const pager = document.createElement("nav");
    pager.className = "topic-pager";
    pager.setAttribute("aria-label", "Previous and next topics");

    const previousLink = document.createElement("a");
    previousLink.href = "#/" + previous.name;
    previousLink.innerHTML = `<span>← Previous</span><strong></strong>`;
    $("strong", previousLink).textContent = previous.label;

    const position = document.createElement("span");
    position.className = "topic-position";
    position.textContent = `${index} / ${trackableViews.length}`;

    const nextLink = document.createElement("a");
    nextLink.href = "#/" + next.name;
    nextLink.innerHTML = `<span>Next →</span><strong></strong>`;
    $("strong", nextLink).textContent = next.label;
    if (index === sequence.length - 1) {
      $("span", nextLink).textContent = "Return →";
    }

    pager.append(previousLink, position, nextLink);
    view.appendChild(pager);
  });

  /* ================= Search dialog ================= */
  const searchDialog = $("#search-dialog");
  const searchOpen = $("#search-open");
  const searchClose = $("#search-close");
  const searchInput = $("#search-input");
  const searchResults = $("#search-results");
  const searchStatus = $("#search-status");
  let searchReturnFocus = null;

  const searchEntries = $$(".view").map((view) => ({
    title: view.dataset.title || "Topic",
    eyebrow: view.dataset.eyebrow || "The Cost of Academic Success",
    headings: cleanText($$("h2, h3, h4, summary", view).map((node) => node.textContent).join(" ")),
    text: cleanText(view.textContent),
    url: "#/" + view.dataset.view
  }));
  searchEntries.push({
    title: "Full essay",
    eyebrow: "Printable academic essay · MLA 9",
    headings: "Argument Works Cited refined thesis",
    text: "The complete 1,194-word argumentative essay, refined thesis, in-text citations and Works Cited. Print or save as PDF for the professor.",
    url: "essay.html"
  });

  function makeSnippet(entry, terms) {
    const source = cleanText(entry.text);
    const lower = source.toLowerCase();
    let index = -1;
    terms.forEach((term) => {
      if (index < 0) index = lower.indexOf(term);
    });
    if (index < 0) index = 0;
    const start = Math.max(0, index - 55);
    const end = Math.min(source.length, index + 125);
    return (start > 0 ? "…" : "") + source.slice(start, end) + (end < source.length ? "…" : "");
  }

  function renderSearch() {
    const query = cleanText(searchInput.value).toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);
    let matches = searchEntries;

    if (terms.length) {
      matches = searchEntries.map((entry) => {
        const title = entry.title.toLowerCase();
        const eyebrow = entry.eyebrow.toLowerCase();
        const headings = entry.headings.toLowerCase();
        const body = entry.text.toLowerCase();
        const haystack = `${title} ${eyebrow} ${headings} ${body}`;
        if (!terms.every((term) => haystack.includes(term))) return null;
        let score = 0;
        terms.forEach((term) => {
          if (title.includes(term)) score += 20;
          if (eyebrow.includes(term)) score += 6;
          if (headings.includes(term)) score += 10;
          if (body.includes(term)) score += 1;
          const occurrences = body.split(term).length - 1;
          score += Math.min(occurrences, 12) * 0.35;
        });
        if (title.includes(query)) score += 12;
        return { entry, score };
      }).filter(Boolean).sort((a, b) => b.score - a.score).map((item) => item.entry);
    }

    searchResults.replaceChildren();
    searchStatus.textContent = terms.length
      ? `${matches.length} ${matches.length === 1 ? "match" : "matches"} for “${cleanText(searchInput.value)}”.`
      : "Browse all topics, or type at least two characters.";

    if (!matches.length) {
      const empty = document.createElement("div");
      empty.className = "search-empty";
      const message = document.createElement("p");
      message.textContent = "No topic matched. Try a broader word such as “education”, “stress”, “income” or “policy”.";
      const clear = document.createElement("button");
      clear.type = "button";
      clear.className = "text-button";
      clear.textContent = "Clear search";
      clear.addEventListener("click", () => {
        searchInput.value = "";
        renderSearch();
        searchInput.focus();
      });
      empty.append(message, clear);
      searchResults.appendChild(empty);
      return;
    }

    matches.forEach((entry) => {
      const link = document.createElement("a");
      link.className = "search-result";
      link.href = entry.url;
      const title = document.createElement("strong");
      title.textContent = entry.title;
      const eyebrow = document.createElement("span");
      eyebrow.textContent = entry.eyebrow;
      const snippet = document.createElement("p");
      snippet.textContent = makeSnippet(entry, terms);
      link.append(title, eyebrow, snippet);
      link.addEventListener("click", () => closeSearch(false));
      searchResults.appendChild(link);
    });
  }

  function openSearch() {
    searchReturnFocus = document.activeElement;
    if (typeof searchDialog.showModal === "function") {
      if (!searchDialog.open) searchDialog.showModal();
    } else {
      searchDialog.setAttribute("open", "");
    }
    document.body.classList.add("search-open");
    renderSearch();
    window.setTimeout(() => searchInput.focus(), 0);
  }

  function closeSearch(returnFocus = true) {
    if (typeof searchDialog.close === "function" && searchDialog.open) searchDialog.close();
    else searchDialog.removeAttribute("open");
    document.body.classList.remove("search-open");
    if (returnFocus && searchReturnFocus && typeof searchReturnFocus.focus === "function") {
      searchReturnFocus.focus();
    }
  }

  searchOpen.addEventListener("click", openSearch);
  searchClose.addEventListener("click", () => closeSearch(true));
  searchInput.addEventListener("input", renderSearch);
  searchDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeSearch(true);
    }
  });
  searchDialog.addEventListener("close", () => {
    document.body.classList.remove("search-open");
  });
  searchDialog.addEventListener("click", (event) => {
    if (event.target !== searchDialog) return;
    const rect = searchDialog.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right &&
      event.clientY >= rect.top && event.clientY <= rect.bottom;
    if (!inside) closeSearch(true);
  });
  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) ||
      document.activeElement.isContentEditable;
    if ((event.ctrlKey || event.metaKey) && key === "k") {
      event.preventDefault();
      if (searchDialog.open) closeSearch(true);
      else openSearch();
    } else if (event.key === "/" && !typing && !searchDialog.open) {
      event.preventDefault();
      openSearch();
    }
  });
  renderSearch();

  /* ================= Scroll to an activity without touching the hash router ================= */
  $$("[data-scroll-target]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.getElementById(button.dataset.scrollTarget);
      if (!target) return;
      target.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
      const heading = $("h3, h4", target);
      if (heading) {
        if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
        window.setTimeout(() => heading.focus({ preventScroll: true }), reduceMotion.matches ? 0 : 420);
      }
    });
  });

  /* ================= Evidence quiz ================= */
  const quizQuestions = [
    {
      question: "In 2025, total private-education spending and participation fell, while spending per participant reached a record. What is the best interpretation?",
      options: [
        "Private education and competitive pressure have disappeared.",
        "The aggregate decline is real, but it does not show that intensity or inequality has disappeared.",
        "Higher spending per participant proves that tutoring causes higher achievement.",
        "The 2025 survey covers only high-income households."
      ],
      answer: 1,
      explanation: "Total expenditure fell 5.7% and participation fell to 75.7%, yet monthly spending per participating student rose 2.0% to 604,000 won. These indicators describe change; they do not by themselves identify its cause.",
      source: "https://mods.go.kr/board.es?act=view&bid=11758&list_no=444220&mid=a20111020000",
      sourceLabel: "Ministry of Data and Statistics, 2025 survey (S4)"
    },
    {
      question: "The 2025 KYRBS reports high stress among 50.3% of girls and 32.9% of boys. Which conclusion is justified?",
      options: [
        "The CSAT caused that exact share of students to feel stressed.",
        "Private tutoring is the only possible explanation for the sex gap.",
        "General stress is widespread, but this cross-sectional survey does not isolate schooling as its cause.",
        "Every student in the survey slept fewer than six hours."
      ],
      answer: 2,
      explanation: "The survey measures general daily stress, depressive symptoms and calculated sleep among 54,170 middle- and high-school participants. It is not an examination-specific causal evaluation; family, peers, media, health and economic conditions may also matter.",
      source: "https://www.kdca.go.kr/bbs/kdca/42/240794/download.do",
      sourceLabel: "KDCA, 2025 Korea Youth Risk Behavior Survey (S5)"
    },
    {
      question: "Why does a common examination not necessarily provide equal educational conditions?",
      options: [
        "Because higher-income households can purchase substantially more supplementary preparation.",
        "Because all Korean students attend private academies for the same number of hours.",
        "Because household income mechanically determines every student’s score.",
        "Because the PISA socioeconomic gap is larger in Korea than in every other system."
      ],
      answer: 0,
      explanation: "In 2025, the highest income group spent 662,000 won per student monthly versus 192,000 won in the lowest group; participation was 84.9% versus 52.8%. That does not prove money buys achievement, but it shows unequal preparation around a formally common standard.",
      source: "https://mods.go.kr/board.es?act=view&bid=11758&list_no=444220&mid=a20111020000",
      sourceLabel: "Ministry of Data and Statistics, 2025 survey, Table 11 (S4)"
    },
    {
      question: "Which finding directly supports the claim that South Korea’s academic achievement is real?",
      options: [
        "The highest and lowest income groups had different tutoring participation rates.",
        "84% of Korean students reached at least Level 2 in PISA 2022 mathematics; 23% were top performers.",
        "Girls reported higher stress than boys in the 2025 KYRBS.",
        "Private-education participation declined in 2025."
      ],
      answer: 1,
      explanation: "PISA 2022 provides direct learning-outcome evidence: 84% reached baseline mathematics proficiency and 23% were top performers, compared with OECD averages of 69% and 9%. This achievement should be preserved in any balanced critique.",
      source: "https://www.oecd.org/en/publications/pisa-2022-results-volume-i-and-ii-country-notes_ed6fbcc5-en/korea_4e0cc43a-en.html",
      sourceLabel: "OECD, PISA 2022 Korea country note (S1)"
    },
    {
      question: "What is the most defensible lesson from Korea’s 1980 tutoring restrictions and the 2000 court decision?",
      options: [
        "Prohibition reliably eliminates demand for supplementary learning.",
        "Policy should use spending totals alone to declare success.",
        "Because the bans were struck down, no regulation of any kind is possible.",
        "Suppressing visible supply did not remove demand; reform also needs public capacity, distribution and health evaluation."
      ],
      answer: 3,
      explanation: "Lee, Lee and Jang document tutoring continuing after prohibition and the 2000 decision against key bans. That history supports a broader public-education strategy. It does not prove that every alternative policy will work.",
      source: "https://doi.org/10.1007/s12564-009-9064-6",
      sourceLabel: "Lee, Lee & Jang, policy history (S9)"
    }
  ];

  const quizStart = $("#quiz-start");
  const quizForm = $("#quiz-form");
  const quizResult = $("#quiz-result");
  const quizQuestion = $("#quiz-question");
  const quizOptions = $("#quiz-options");
  const quizFeedback = $("#quiz-feedback");
  const quizMessage = $("#quiz-message");
  const quizCheck = $("#quiz-check");
  const quizNext = $("#quiz-next");
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;

  function renderQuizQuestion() {
    const item = quizQuestions[quizIndex];
    quizAnswered = false;
    $("#quiz-count").textContent = `Question ${quizIndex + 1} of ${quizQuestions.length}`;
    $("#quiz-running-score").textContent = `Score: ${quizScore}`;
    $("#quiz-progress").setAttribute("aria-valuenow", String(quizIndex + 1));
    $("#quiz-progress-bar").style.width = `${((quizIndex + 1) / quizQuestions.length) * 100}%`;
    quizQuestion.textContent = item.question;
    quizOptions.replaceChildren();
    quizMessage.textContent = "";
    quizFeedback.hidden = true;
    quizFeedback.replaceChildren();
    quizCheck.hidden = false;
    quizCheck.disabled = true;
    quizNext.hidden = true;

    item.options.forEach((option, optionIndex) => {
      const label = document.createElement("label");
      label.className = "quiz-option";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "quiz-answer";
      input.value = String(optionIndex);
      const text = document.createElement("span");
      text.textContent = option;
      label.append(input, text);
      input.addEventListener("change", () => {
        $$(".quiz-option", quizOptions).forEach((node) => node.classList.remove("is-selected"));
        label.classList.add("is-selected");
        quizCheck.disabled = false;
        quizMessage.textContent = "";
      });
      quizOptions.appendChild(label);
    });
  }

  function startQuiz() {
    quizIndex = 0;
    quizScore = 0;
    quizStart.hidden = true;
    quizResult.hidden = true;
    quizForm.hidden = false;
    renderQuizQuestion();
  }

  function checkQuizAnswer() {
    if (quizAnswered) return;
    const selected = $('input[name="quiz-answer"]:checked', quizForm);
    if (!selected) {
      quizMessage.textContent = "Choose an answer before checking.";
      return;
    }
    const item = quizQuestions[quizIndex];
    const selectedIndex = Number(selected.value);
    const correct = selectedIndex === item.answer;
    quizAnswered = true;
    if (correct) quizScore += 1;
    $("#quiz-running-score").textContent = `Score: ${quizScore}`;

    $$('input[name="quiz-answer"]', quizForm).forEach((input) => {
      input.disabled = true;
      const label = input.closest(".quiz-option");
      if (Number(input.value) === item.answer) label.classList.add("is-correct");
      else if (input.checked) label.classList.add("is-incorrect");
      else label.classList.add("is-dimmed");
    });

    const heading = document.createElement("strong");
    heading.textContent = correct ? "Correct — the distinction holds." : "Not quite — inspect the evidence boundary.";
    const explanation = document.createElement("p");
    explanation.textContent = item.explanation;
    const source = document.createElement("a");
    source.href = item.source;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    source.textContent = item.sourceLabel + " ↗";
    quizFeedback.className = `quiz-feedback ${correct ? "is-correct" : "is-incorrect"}`;
    quizFeedback.append(heading, explanation, source);
    quizFeedback.hidden = false;
    quizCheck.hidden = true;
    quizNext.hidden = false;
    quizNext.textContent = quizIndex === quizQuestions.length - 1 ? "See my result →" : "Next question →";
    quizNext.focus();
  }

  function showQuizResult() {
    quizForm.hidden = true;
    quizResult.hidden = false;
    $("#quiz-score").textContent = `${quizScore} / ${quizQuestions.length}`;
    const strong = quizScore === 5;
    const developing = quizScore >= 3;
    $("#quiz-result-title").textContent = strong
      ? "Evidence expert"
      : developing ? "Strong critical reader" : "Keep investigating";
    $("#quiz-result-copy").textContent = strong
      ? "You kept unlike indicators, populations and causal claims apart. Now apply the same discipline to your own reform priorities."
      : developing
        ? "You have the central distinctions. Revisit the explanations for the questions you missed before building your brief."
        : "The evidence pages will help: start with the achievement, private-education and well-being topics, then try again. Your result is private and is not sent anywhere.";
    quizResult.focus();
  }

  $("#quiz-start-button").addEventListener("click", startQuiz);
  $("#quiz-retry").addEventListener("click", startQuiz);
  $("#quiz-restart-mid").addEventListener("click", startQuiz);
  quizCheck.addEventListener("click", checkQuizAnswer);
  quizNext.addEventListener("click", () => {
    if (!quizAnswered) return;
    if (quizIndex === quizQuestions.length - 1) showQuizResult();
    else {
      quizIndex += 1;
      renderQuizQuestion();
    }
  });

  /* ================= Reform priority builder ================= */
  const BRIEF_KEY = "kea-reform-brief-v1";
  const priorityInputs = $$('input[name="priority"]');
  const rationale = $("#priority-rationale");
  const priorityMessage = $("#priority-message");
  const briefStatus = $("#brief-status");
  const briefPriorities = $("#brief-priorities");
  const saveBriefButton = $("#save-brief");
  const downloadBriefButton = $("#download-brief");
  const copyBriefButton = $("#copy-brief");

  function selectedPriorities() {
    return priorityInputs.filter((input) => input.checked);
  }

  function priorityTitles() {
    return selectedPriorities().map((input) => input.dataset.title);
  }

  function updateCharacterCount() {
    $("#character-count").textContent = `${rationale.value.length} / 600`;
  }

  function renderBrief() {
    const chosen = selectedPriorities();
    const count = chosen.length;
    $("#priority-count").textContent = `${count} / 3 selected`;
    priorityMessage.textContent = count === 0
      ? "Select three priorities to generate your brief."
      : count < 3
        ? `Choose ${3 - count} more ${3 - count === 1 ? "priority" : "priorities"} to complete your package.`
        : "Your package is ready. Add your rationale, then save, copy or download it.";

    briefPriorities.replaceChildren();
    chosen.forEach((input) => {
      const item = document.createElement("li");
      item.textContent = input.dataset.title;
      briefPriorities.appendChild(item);
    });
    $("#brief-empty").hidden = count > 0;
    $("#brief-rationale").hidden = !cleanText(rationale.value);
    $("#brief-rationale-text").textContent = rationale.value.trim();
    updateCharacterCount();

    [saveBriefButton, downloadBriefButton, copyBriefButton].forEach((button) => {
      button.disabled = count !== 3;
    });
  }

  function markBriefUnsaved() {
    if (readStore(BRIEF_KEY, null)) briefStatus.textContent = "You have changes that are not saved.";
  }

  priorityInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked && selectedPriorities().length > 3) {
        input.checked = false;
        notify("Choose up to three priorities. Deselect one before adding another.");
      }
      priorityInputs.forEach((item) => {
        item.closest(".priority-option").classList.toggle("is-selected", item.checked);
      });
      renderBrief();
      markBriefUnsaved();
    });
  });
  rationale.addEventListener("input", () => {
    renderBrief();
    markBriefUnsaved();
  });

  function buildBriefText() {
    const lines = [
      "THE COST OF ACADEMIC SUCCESS — MY REFORM BRIEF",
      "South Korea’s competitive education system",
      "Created: " + new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
      "",
      "MY THREE PRIORITIES"
    ];
    priorityTitles().forEach((title, index) => lines.push(`${index + 1}. ${title}`));
    lines.push("", "MY RATIONALE");
    lines.push(rationale.value.trim() || "No rationale entered.");
    lines.push(
      "",
      "EVIDENCE BOUNDARY",
      "This is my own evidence-informed judgement, not a forecast of policy effects. Existing ministry measures and this project’s recommendations are distinguished on the Reform & Policy page.",
      "Ministry of Education, Plan to Reduce Private Education (S12):",
      "https://english.moe.go.kr/boardCnts/viewRenewal.do?m=0202&s=english&page=19&boardID=265&boardSeq=95529&lev=0&opType=N",
      "Project dashboard:",
      window.location.href.split("#")[0].replace(/index\.html$/, "index.html") + "#/reform"
    );
    return lines.join("\r\n");
  }

  function saveBrief() {
    if (selectedPriorities().length !== 3) return;
    const payload = {
      priorities: selectedPriorities().map((input) => input.value),
      rationale: rationale.value,
      savedAt: new Date().toISOString()
    };
    if (writeStore(BRIEF_KEY, payload)) {
      briefStatus.textContent = "Saved privately in this browser. Your answers were not uploaded.";
      notify("Your reform brief is saved on this device.");
    } else {
      briefStatus.textContent = "Browser storage is unavailable. Download or copy the brief to keep it.";
      notify("Local storage is unavailable — download your brief instead.");
    }
  }

  function downloadBrief() {
    if (selectedPriorities().length !== 3) return;
    const blob = new Blob(["\ufeff" + buildBriefText()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-south-korea-education-reform-brief.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    briefStatus.textContent = "Brief downloaded as a UTF-8 text file.";
    notify("Your reform brief has been downloaded.");
  }

  function fallbackCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch (error) { copied = false; }
    area.remove();
    return copied;
  }

  async function copyBrief() {
    if (selectedPriorities().length !== 3) return;
    const text = buildBriefText();
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (error) { copied = false; }
    }
    if (!copied) copied = fallbackCopy(text);
    briefStatus.textContent = copied
      ? "Brief copied. Paste it into your notes or a document."
      : "Copy was unavailable in this browser. Use Download .txt instead.";
    notify(copied ? "Brief copied to the clipboard." : "Copy unavailable — use the download button.");
  }

  saveBriefButton.addEventListener("click", saveBrief);
  downloadBriefButton.addEventListener("click", downloadBrief);
  copyBriefButton.addEventListener("click", copyBrief);
  $("#reset-brief").addEventListener("click", () => {
    const hasContent = selectedPriorities().length > 0 || rationale.value.length > 0;
    if (hasContent && !window.confirm("Clear your selected priorities and rationale from this page and this browser?")) return;
    priorityInputs.forEach((input) => {
      input.checked = false;
      input.closest(".priority-option").classList.remove("is-selected");
    });
    rationale.value = "";
    removeStore(BRIEF_KEY);
    briefStatus.textContent = "Your brief has been cleared.";
    renderBrief();
    notify("Reform priorities and rationale cleared.");
  });

  const savedBrief = readStore(BRIEF_KEY, null);
  if (savedBrief && Array.isArray(savedBrief.priorities)) {
    const allowed = new Set(priorityInputs.map((input) => input.value));
    savedBrief.priorities.slice(0, 3).forEach((value) => {
      if (!allowed.has(value)) return;
      const input = priorityInputs.find((item) => item.value === value);
      input.checked = true;
      input.closest(".priority-option").classList.add("is-selected");
    });
    rationale.value = typeof savedBrief.rationale === "string" ? savedBrief.rationale.slice(0, 600) : "";
    if (selectedPriorities().length) {
      briefStatus.textContent = "Restored the brief saved in this browser.";
    }
  }
  renderBrief();
}());
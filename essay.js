/* Standalone essay: reading progress and print only.
   The research publication's interactive controls live in script.js. */
(function () {
  "use strict";

  const progress = document.getElementById("reading-progress");
  let ticking = false;

  function updateProgress() {
    const available = document.documentElement.scrollHeight - window.innerHeight;
    const percentage = available > 0
      ? Math.min(100, Math.max(0, (window.scrollY / available) * 100))
      : 0;
    progress.style.width = percentage.toFixed(2) + "%";
    progress.setAttribute("aria-valuenow", String(Math.round(percentage)));
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  document.querySelectorAll("button[data-print]").forEach((button) => {
    button.addEventListener("click", () => window.print());
  });
}());

// Apply the saved setting before the first paint. The stylesheet handles the system default.
(() => {
  const root = document.documentElement;
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch {
    // Storage may be unavailable when the page is opened as a local file.
  }

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector(".theme-toggle");
    function updateButton() {
      const dark = root.dataset.theme ? root.dataset.theme === "dark" : systemDark.matches;
      const target = dark ? "Light" : "Dark";
      button.toggleAttribute("data-night", dark);
      button.querySelector("span").textContent = target;
      button.setAttribute("aria-label", "Switch to " + target.toLowerCase() + " mode");
    }
    updateButton();
    button.hidden = false;
    systemDark.addEventListener("change", updateButton);
    button.addEventListener("click", () => {
      root.dataset.theme = button.hasAttribute("data-night") ? "light" : "dark";
      updateButton();
      try {
        localStorage.setItem("theme", root.dataset.theme);
      } catch {
        // Keep this choice for the current page only.
      }
    });

    const header = document.querySelector("header");
    const links = Array.from(document.querySelectorAll('nav a[href^="#"]'));
    const sections = links.map(link => document.querySelector(link.hash));
    let active;
    function updateSection() {
      const threshold = header.offsetHeight + 18;
      const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
      // Several of the short final sections can share the same scroll position.
      const target = atEnd && links.find(link =>
        link.hash === location.hash && document.querySelector(link.hash).getBoundingClientRect().top >= threshold - 20
      );
      const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
      const current = target || (atEnd ? links.at(-1) : links[Math.max(index, 0)]);
      if (current === active) return;
      if (active) active.removeAttribute("aria-current");
      current.setAttribute("aria-current", "location");
      active = current;
    }
    updateSection();
    const filters = document.querySelector(".filters");
    const papers = Array.from(document.querySelectorAll("#papers article"));
    function filterPapers(button) {
      const topic = button.dataset.topic;
      for (const option of filters.querySelectorAll("button")) {
        option.setAttribute("aria-pressed", String(option === button));
      }
      for (const paper of papers) {
        paper.hidden = topic !== "all" && !paper.dataset.topics.split(" ").includes(topic);
      }
      const count = papers.filter(paper => !paper.hidden).length;
      filters.querySelector("[role=status]").textContent = count + (count === 1 ? " paper" : " papers");
      updateSection();
    }
    filters.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (button) filterPapers(button);
    });
    filters.hidden = false;
    filterPapers(filters.querySelector('[aria-pressed="true"]'));
    window.addEventListener("scroll", updateSection, { passive: true });
    window.addEventListener("hashchange", updateSection);
    window.addEventListener("resize", updateSection);

    // Only count visits to the published home page.
    const map = document.querySelector(".visitor-map");
    if (map && location.origin === "https://kcheng0407.github.io" &&
        ["/", "/index.html"].includes(location.pathname)) {
      const image = map.querySelector("img");
      image.addEventListener("load", () => {
        map.hidden = false;
        updateSection();
      }, { once: true });
      image.src = image.dataset.src;
    }
  });
})();

(() => {
  const tabList = document.querySelector(".poster-tabs");
  const search = document.getElementById("poster-query");
  const clearButton = document.getElementById("poster-clear");
  const status = document.getElementById("poster-results");
  if (!tabList || !search || !clearButton || !status) return;

  const normalize = (text) => text.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u2010-\u2015]/g, "-")
    .toLowerCase();

  const sessions = Array.from(tabList.querySelectorAll("[data-session]"), (tab) => {
    const panel = document.getElementById(tab.dataset.session);
    const rows = Array.from(panel.querySelectorAll("tbody tr"), (row) => ({
      element: row,
      id: row.dataset.posterId,
      text: normalize(row.textContent)
    }));
    return { id: panel.id, tab, panel, rows, matches: rows.length };
  });

  const sessionFromHash = () => sessions.find((session) => `#${session.id}` === window.location.hash);
  let active = sessionFromHash() || sessions[0];

  function updateHash(mode) {
    const hash = `#${active.id}`;
    if (window.location.hash === hash) return;
    try {
      window.history[`${mode}State`](null, "", hash);
    } catch (error) {
      if (error.name !== "SecurityError") throw error;
      // Local-file previews can restrict the History API; use ordinary fragment navigation.
      const { scrollX, scrollY } = window;
      window.addEventListener("hashchange", () => {
        window.scrollTo({ top: scrollY, left: scrollX, behavior: "instant" });
      }, { once: true });
      if (mode === "replace") window.location.replace(hash);
      else window.location.hash = hash;
    }
  }

  function render() {
    const querying = search.value.trim().length > 0;
    const totalMatches = sessions.reduce((sum, session) => sum + session.matches, 0);
    sessions.forEach((session) => {
      const selected = session === active;
      session.tab.setAttribute("aria-selected", String(selected));
      session.tab.tabIndex = selected ? 0 : -1;
      session.panel.hidden = !selected;
      session.panel.querySelector("table").hidden = session.matches === 0;
      const empty = session.panel.querySelector(".poster-empty");
      empty.hidden = session.matches !== 0;
      empty.textContent = totalMatches ? "No matching posters in this session." : "No posters match your search.";
      session.tab.querySelector(".poster-tab-count").textContent = querying
        ? `${session.matches}/${session.rows.length}` : String(session.rows.length);
    });
    clearButton.hidden = search.value.length === 0;
    status.textContent = querying
      ? `${totalMatches} matching ${totalMatches === 1 ? "poster" : "posters"}: ${sessions[0].matches} morning, ${sessions[1].matches} afternoon.`
      : `${active.rows.length} posters in the ${active.id} session.`;
  }

  function selectSession(session, focus = false) {
    active = session;
    render();
    updateHash("push");
    if (focus) session.tab.focus();
  }

  function filter() {
    const query = normalize(search.value.trim());
    const numericId = /^#?\d+$/.test(query) ? String(Number(query.replace(/^#/, ""))) : null;
    const terms = query.split(/\s+/).filter(Boolean);
    sessions.forEach((session) => {
      session.matches = 0;
      session.rows.forEach((row) => {
        const match = numericId !== null ? row.id === numericId : terms.every((term) => row.text.includes(term));
        row.element.hidden = !match;
        if (match) session.matches += 1;
      });
    });
    // Take an ID or title search directly to its session when the current one has no matches.
    if (active.matches === 0) {
      const matchingSession = sessions.find((session) => session.matches > 0);
      if (matchingSession) {
        active = matchingSession;
        updateHash("replace");
      }
    }
    render();
  }

  tabList.setAttribute("role", "tablist");
  sessions.forEach((session, index) => {
    session.tab.setAttribute("role", "tab");
    session.tab.setAttribute("aria-controls", session.id);
    session.panel.setAttribute("role", "tabpanel");
    session.panel.setAttribute("aria-labelledby", session.tab.id);
    session.panel.tabIndex = 0;
    session.tab.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      selectSession(session);
    });
    session.tab.addEventListener("keydown", (event) => {
      let next;
      if (event.key === "ArrowRight") next = (index + 1) % sessions.length;
      if (event.key === "ArrowLeft") next = (index - 1 + sessions.length) % sessions.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = sessions.length - 1;
      if (event.key === " ") next = index;
      if (next !== undefined) {
        event.preventDefault();
        selectSession(sessions[next], true);
      }
    });
  });

  search.addEventListener("input", filter);
  search.addEventListener("search", filter);
  clearButton.addEventListener("click", () => {
    search.value = "";
    filter();
    search.focus();
  });
  function syncLocation() {
    active = sessionFromHash() || sessions[0];
    render();
  }
  window.addEventListener("popstate", syncLocation);
  window.addEventListener("hashchange", syncLocation);

  document.querySelector(".poster-search").hidden = false;
  status.hidden = false;
  render();

  // Session links select a tab; keep the search and session controls in view on arrival.
  if (sessionFromHash()) {
    window.addEventListener("load", () => window.scrollTo({ top: 0, left: 0, behavior: "instant" }), { once: true });
  }
})();

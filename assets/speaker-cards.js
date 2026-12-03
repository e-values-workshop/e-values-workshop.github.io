(() => {
  document.querySelectorAll(".speaker-grid [data-talk]").forEach((card) => {
    const talk = document.getElementById(card.dataset.talk);
    const details = talk?.querySelector(".schedule-talk-details");
    const title = talk?.querySelector("summary .schedule-talk-title");
    const time = talk?.querySelector("time");
    const name = card.querySelector("h3")?.textContent.trim();
    if (!details || !title || !time || !name || card.classList.contains("speaker-card")) return;

    const front = document.createElement("div");
    front.className = "person-card speaker-card-front";
    front.id = `${card.dataset.talk}-profile`;
    front.append(...card.childNodes);

    const back = document.createElement("div");
    back.className = "person-card speaker-card-back";
    back.id = `${card.dataset.talk}-card`;
    back.inert = true;
    back.setAttribute("aria-hidden", "true");

    const heading = document.createElement("h3");
    heading.textContent = name;
    const slot = document.createElement("p");
    slot.className = "speaker-talk-time";
    slot.textContent = `${time.textContent.trim()} (Paris time)`;

    // Keep the schedule as the single source of talk details.
    const content = details.cloneNode(true);
    content.className = "speaker-talk-content";
    const cardTitle = document.createElement("p");
    cardTitle.className = "schedule-talk-title";
    cardTitle.append(...title.cloneNode(true).childNodes);
    content.prepend(cardTitle);
    content.tabIndex = 0;
    content.setAttribute("role", "region");
    content.setAttribute("aria-label", `Talk details for ${name}`);

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "speaker-card-action";
    openButton.textContent = "Talk details";
    openButton.setAttribute("aria-label", `Show talk details for ${name}`);
    openButton.setAttribute("aria-controls", back.id);
    openButton.setAttribute("aria-expanded", "false");

    const backButton = document.createElement("button");
    backButton.type = "button";
    backButton.className = "speaker-card-action";
    backButton.textContent = "Back to speaker";
    backButton.setAttribute("aria-label", `Back to ${name}'s profile`);
    backButton.setAttribute("aria-controls", front.id);

    front.append(openButton);
    back.append(heading, slot, content, backButton);

    const inner = document.createElement("div");
    inner.className = "speaker-card-inner";
    inner.append(front, back);
    card.classList.replace("person-card", "speaker-card");
    card.setAttribute("aria-label", name);
    card.append(inner);

    function flip(showDetails) {
      card.classList.toggle("is-flipped", showDetails);
      openButton.setAttribute("aria-expanded", String(showDetails));
      const active = showDetails ? back : front;
      const inactive = showDetails ? front : back;
      active.inert = false;
      active.removeAttribute("aria-hidden");
      if (showDetails) content.scrollTop = 0;
      (showDetails ? content : openButton).focus({ preventScroll: true });
      inactive.inert = true;
      inactive.setAttribute("aria-hidden", "true");
    }

    openButton.addEventListener("click", () => flip(true));
    backButton.addEventListener("click", () => flip(false));
    back.addEventListener("click", (event) => {
      if (event.target.closest("button, a") || window.getSelection()?.toString()) return;
      flip(false);
    });
    card.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && card.classList.contains("is-flipped")) {
        event.preventDefault();
        event.stopPropagation();
        flip(false);
      }
    });
  });
})();

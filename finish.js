(() => {
  const bar = document.querySelector(".bar");
  const quickRide = document.querySelector(".quick-ride");
  const footer = document.querySelector("#kontakt");
  let anchor = scrollY;
  let returning = false;
  try {
    returning = localStorage.getItem("ncs:visited") === "1";
    localStorage.setItem("ncs:visited", "1");
  } catch { /* The full intro also works without storage. */ }
  if (returning) { document.body.classList.add("returning"); schedule(); }
  function navigation() {
    const y = Math.max(0, scrollY);
    const inStory = story.getBoundingClientRect().bottom >= innerHeight * .85;
    if (Math.abs(y - anchor) > 16 || y === 0) {
      bar.classList.toggle("backtrack", inStory && y < anchor && y > 24);
      anchor = y;
    }
    bar.classList.toggle("away", !inStory);
    // The cinema and the fleet already have their own booking actions.
    quickRide.hidden = collection.getBoundingClientRect().bottom > innerHeight * .6 ||
      footer.getBoundingClientRect().top < innerHeight || dialog.open;
  }
  dialog.addEventListener("close", navigation);
  navigation();
  addEventListener("scroll", navigation, {passive:true});
  addEventListener("resize", navigation);

  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      if (reduced.matches) continue;
      target.classList.add("in-view");
      if (target.matches("h2")) {
        const lines = Math.max(1, Math.round(target.offsetHeight / parseFloat(getComputedStyle(target).lineHeight)) || 1);
        target.animate(Array.from({length:lines+1}, (_,i) => ({
          clipPath:"inset(0 0 "+(100-i*100/lines)+"% 0)",
          translate:"0 "+(12-i*12/lines)+"px", easing:"ease-out"
        })), {duration:420+lines*130});
      }
    }
  }, {threshold:.12});
  document.querySelectorAll(".service-photo, .editor h2, .city h2, footer, footer h2").forEach(el => reveal.observe(el));
})();

function decorateActions() {
  const selector = "[data-book], .routes button, .airport";
  for (const action of document.querySelectorAll(selector)) {
    if (!action.textContent.trim().endsWith("↗") || action.querySelector(".ride-arrow")) continue;
    const arrow = document.createElement("span");
    arrow.className = "ride-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    action.textContent = action.textContent.trim().slice(0,-1).trimEnd();
    action.append(arrow);
  }
}
decorateActions();
one("#lang").addEventListener("click", decorateActions);

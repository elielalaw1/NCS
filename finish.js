(() => {
  const bar = document.querySelector(".bar");
  function navigation() {
    bar.classList.toggle("glass", scrollY > 24);
    bar.classList.toggle("away", story.getBoundingClientRect().bottom < innerHeight * .85);
  }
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

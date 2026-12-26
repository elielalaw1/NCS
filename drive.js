const light = one(".lightSwitch"),
  beam = one(".glow");
function labelLight() {
  const day = fleet.classList.contains("day");
  light.setAttribute("aria-pressed", day);
  light.textContent = day
    ? tr("☾ Aften", "☾ Night")
    : tr("☀ Dagslys", "☀ Daylight");
}
light.onclick = () => {
  fleet.classList.toggle("day");
  labelLight();
};
fleet.addEventListener(
  "pointermove",
  (e) => {
    if (reduced.matches) return;
    const box = fleet.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    beam.style.transform = `translate(${x * 154 - 50}%,${y * 139 - 50}%)`;
  },
  { passive: true },
);
one("#lang").addEventListener("click", labelLight);

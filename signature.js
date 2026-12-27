(() => {
  const logo = document.querySelector(".signature-mark");
  const parts = [...logo.querySelectorAll("g")];
  const reset = () => parts.forEach(part => part.style.transform = "");
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  quiet.addEventListener("change", reset);
  logo.addEventListener("pointermove", e => {
    if (quiet.matches) return;
    const rect = logo.getBoundingClientRect();
    const x = (e.clientX - rect.left) * 258 / rect.width;
    const y = (e.clientY - rect.top) * 64 / rect.height;
    parts.forEach((part, i) => {
      const [cx, cy] = part.dataset.center.split(" ").map(Number);
      const near = Math.max(0, 1 - Math.hypot(x - cx, y - cy) / 58);
      const side = i % 2 ? 1 : -1;
      const dy = (cy < 32 ? -1 : 1) * near * 6;
      part.style.transform = 'translate(' + side * near * 2 + 'px,' + dy + 'px) rotate(' + side * near * 8 + 'deg)';
    });
  });
  for (const event of ["pointerleave","pointercancel","pointerup"]) logo.addEventListener(event,reset);
  logo.addEventListener("pointerdown", e => {
    if (e.pointerType === "touch") logo.dispatchEvent(new PointerEvent("pointermove",e));
  });
})();

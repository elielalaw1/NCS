const story = document.querySelector(".story");
const fleet = document.querySelector(".fleet");
const films = [...document.querySelectorAll(".film")];
const vehicles = [...document.querySelectorAll(".vehicles img")];
const tabs = [...document.querySelectorAll(".chooser button")];
const controls = document.querySelector(".controls");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const names = ["EQE", "V-Class", "Sprinter"];
const details = [
  "Elektrisk sedan til møder og private ture.",
  "Til familien med bagage eller kolleger på samme rute.",
  "Til større grupper på vej til konferencer og arrangementer.",
];
const series = ["295121", "447815", "907745"];
// Optical centre and tyre baseline offsets for each 1920 × 1080 camera view.
const alignment = [
  [
    [0, 14],
    [0, 14],
    [2, 14],
    [-2, 14],
    [-2, 15],
    [-1, 14],
    [-1, 15],
    [0, 15],
    [0, 15],
    [0, 15],
    [2, 14],
    [1, 15],
    [0, 14],
    [1, 15],
    [1, 14],
    [0, 14],
    [-1, 14],
    [-2, 14],
    [0, 14],
    [2, 14],
    [1, 14],
    [0, 14],
    [-1, 14],
    [0, 15],
    [0, 14],
    [-1, 15],
    [0, 15],
    [1, 15],
    [2, 15],
    [0, 15],
    [1, 14],
    [1, 14],
    [2, 15],
    [2, 14],
    [0, 14],
    [0, 14],
  ],
  [
    [0, 1],
    [0, -4],
    [3, -3],
    [-2, -1],
    [0, 2],
    [-8, 6],
    [1, 9],
    [1, 9],
    [7, 14],
    [-2, 13],
    [-14, 8],
    [-10, 4],
    [20, 0],
    [0, 3],
    [-4, 7],
    [-8, 4],
    [-3, 1],
    [-6, 0],
    [1, 0],
    [4, 0],
    [1, 1],
    [2, 3],
    [1, 6],
    [-2, 9],
    [4, 12],
    [14, 9],
    [2, 6],
    [0, 10],
    [-1, 5],
    [0, 0],
    [7, 4],
    [0, 7],
    [-2, 3],
    [-2, 2],
    [4, 0],
    [-2, -1],
  ],
  [
    [-3, 15],
    [-60, 15],
    [-76, 14],
    [-83, 15],
    [-82, 18],
    [-74, 22],
    [-60, 28],
    [-44, 33],
    [-28, 40],
    [-16, 46],
    [-4, 41],
    [14, 36],
    [40, 30],
    [60, 27],
    [74, 25],
    [80, 23],
    [76, 22],
    [54, 22],
    [0, 23],
    [-52, 23],
    [-74, 22],
    [-80, 23],
    [-74, 25],
    [-60, 27],
    [-40, 30],
    [-14, 35],
    [3, 40],
    [16, 46],
    [28, 39],
    [44, 32],
    [60, 27],
    [74, 22],
    [82, 18],
    [82, 14],
    [75, 14],
    [60, 15],
  ],
];
const modelScale = [1.23, 1.16, 1.39];
const displayed = [4, 4, 3];
const clamp = (n) => Math.max(0, Math.min(1, n));
const smooth = (n) => n * n * (3 - 2 * n);
const offsets = [0, 0, 0];
let current = -1,
  manual = 0;
// US passenger van studio views. Offsets centre the silhouette at the same tyre baseline.
const blackViews = new Map([
  [0, ["FR", -2, 11]],
  [3, ["PS", -82, 8]],
  [22, ["DR", -75, -3]],
  [27, ["DP", 16, 33]],
  [33, ["DS", 82, 8]],
]);
const studioAngles = [3, 0, 33, 27, 22];
let studio = true;
let photoOffset = 0;
function galleryMode() {
  return current === 2 && studio;
}
function turn(delta) {
  if (galleryMode()) photoOffset = (photoOffset + (delta % 5) + 5) % 5;
  else offsets[current] = (offsets[current] + (delta % 36) + 36) % 36;
  schedule();
}
const modeButton = document.createElement("button");
modeButton.className = "view-mode";
controls.querySelector("span").after(modeButton);
modeButton.onclick = () => {
  studio = !studio;
  schedule();
};
function source(model, index) {
  return (
    "fleet/" +
    series[model] +
    "BE" +
    String(index * 10).padStart(3, "0") +
    ".webp?v=studio1"
  );
}
const pool = new Map();
function load(url) {
  if (!pool.has(url)) {
    const image = new Image();
    image.onload = schedule;
    image.src = url;
    pool.set(url, image);
    if (pool.size > 30) pool.delete(pool.keys().next().value);
  }
  return pool.get(url);
}
function progressOf(element) {
  const rect = element.getBoundingClientRect();
  return clamp(
    -rect.top /
      Math.max(1, rect.height - element.firstElementChild.offsetHeight),
  );
}
const cues = [...document.querySelectorAll(".cue")];
const timings = [
  [-0.09, 0.105],
  [0.11, 0.265],
  [0.285, 0.48],
  [0.635, 0.8],
  [0.875, 1.1],
];
const timeline = document.querySelector(".timeline");
let playhead = progressOf(story);
let fleetPosition = progressOf(fleet) * 3;
const watch = one(".watch");
let playback = -1;
let failed = false;
let paused = false;
const directFilm = document.createElement("a");
directFilm.className = "direct-film";
directFilm.target = "_blank";
directFilm.rel = "noopener";
directFilm.hidden = true;
watch.before(directFilm);
let waitingTimer;
let waiting = false;
function trackLoading(index) {
  clearTimeout(waitingTimer);
  directFilm.href = films[index].dataset.src;
  waiting = films[index].readyState < 2;
  directFilm.hidden = true;
  updateWatch();
  if (waiting)
    waitingTimer = setTimeout(() => {
      if (films[index].readyState < 2) {
        directFilm.hidden = false;
        waiting = false;
        updateWatch();
      }
    }, 5000);
}
function prepare(film) {
  film.muted = true;
  film.defaultMuted = true;
  film.playsInline = true;
  if (!film.hasAttribute("src") || film.error) {
    film.preload = "auto";
    film.setAttribute("webkit-playsinline", "");
    film.src = film.dataset.src + "#t=0.01";
    film.load();
  }
}
function setupFilms() {
  if (!reduced.matches) {
    prepare(films[0]);
    trackLoading(0);
  }
}
function updateWatch() {
  directFilm.textContent = tr("Åbn video ↗", "Open video ↗");
  watch.textContent = waiting
    ? tr("Indlæser…", "Loading…")
    : paused
      ? tr("▶ Fortsæt", "▶ Resume")
      : failed
        ? tr("↻ Prøv igen", "↻ Retry video")
        : playback === -1
          ? tr("▶ Se filmen", "▶ Play film")
          : tr("Ⅱ Pause", "Ⅱ Pause");
}
function stopFilm() {
  paused = false;
  if (reduced.matches || story.classList.contains("poster"))
    story.classList.remove("ready");
  playback = -1;
  films.forEach((f) => f.pause());
  updateWatch();
}
function usePoster() {
  clearTimeout(waitingTimer);
  waiting = false;
  directFilm.href = films[Math.max(0, playback)].dataset.src;
  directFilm.hidden = false;
  failed = true;
  stopFilm();
  story.classList.add("poster");
  story.classList.remove("ready");
  schedule();
}
async function playFilm(index) {
  failed = false;
  paused = false;
  playback = index;
  updateWatch();
  const film = films[index];
  prepare(film);
  trackLoading(index);
  if (film.ended) film.currentTime = 0;
  try {
    await film.play();
    if (playback !== index) return;
    story.classList.add("ready");
    schedule();
  } catch (e) {
    if (playback === index) usePoster();
  }
}
watch.onclick = () => {
  if (playback >= 0 && films[playback].readyState < 2) {
    playFilm(playback);
    return;
  }
  if (paused) {
    playFilm(playback);
    return;
  }
  if (playback >= 0) {
    films[playback].pause();
    paused = true;
    updateWatch();
    schedule();
    return;
  }
  const index = failed || reduced.matches ? 0 : Number(playhead >= 272 / 546);
  playFilm(index);
};
films.forEach((film, i) => {
  film.addEventListener("ended", () => {
    if (playback !== i) return;
    if (i === 0) {
      playFilm(1);
      films[1].currentTime = 0;
    } else {
      stopFilm();
      schedule();
    }
  });
  film.addEventListener("timeupdate", () => {
    if (playback === i) schedule();
  });
  function showReady() {
    if (i !== (playback >= 0 ? playback : Number(playhead >= 272 / 546)))
      return;
    clearTimeout(waitingTimer);
    waiting = false;
    directFilm.hidden = true;
    updateWatch();
    schedule();
  }
  film.addEventListener("playing", showReady);
  film.addEventListener("canplay", showReady);
  film.addEventListener("loadeddata", () => {
    showReady();
    if (i === 0 && (!reduced.matches || playback >= 0)) {
      story.classList.add("ready");
      if (!reduced.matches) prepare(films[1]);
    }
  });
  film.addEventListener("error", () => {
    if (i === playback || i === 0 || playhead >= 272 / 546) usePoster();
  });
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopFilm();
});
one("#lang").addEventListener("click", updateWatch);
let lastTick = 0;
function paint(now = performance.now()) {
  const still = reduced.matches || story.classList.contains("poster");
  const target = still ? 0 : progressOf(story);
  const elapsed = Math.min(42, now - lastTick);
  lastTick = now;
  if (still || Math.abs(target - playhead) < 0.0006) playhead = target;
  else {
    playhead += (target - playhead) * (1 - Math.exp(-elapsed / 145));
    schedule();
  }
  if (
    playback >= 0 &&
    story.getBoundingClientRect().bottom < innerHeight * 0.45
  )
    stopFilm();
  const p =
    playback >= 0
      ? clamp((films[playback].currentTime * 24 + (playback ? 272 : 0)) / 546)
      : playhead;
  const frame = Math.round(p * 546);
  const active = playback >= 0 ? playback : Number(frame >= 272);
  if (active === 1 && !still && !films[1].hasAttribute("src"))
    prepare(films[1]);
  if (active === 1 && films[1].error && !failed) usePoster();
  films.forEach((film, i) => {
    const visible =
      (!still || playback >= 0) && active === i && film.readyState >= 2;
    if (visible || still || film.error)
      film.style.opacity = visible ? "1" : "0";
    if (visible) films[1 - i].style.opacity = "0";
    if (playback < 0 && !film.seeking && film.duration && !still) {
      const local = i ? Math.max(0, frame - 272) : Math.min(frame, 271);
      const time = local / 24;
      if (Math.abs(film.currentTime - time) > 0.018) film.currentTime = time;
    }
  });
  cues.forEach((cue, i) => {
    const [start, end] = timings[i];
    const enter = smooth(clamp((p - start) / 0.045));
    const leave = smooth(clamp((p - end + 0.042) / 0.042));
    const visible = enter * (1 - leave);
    cue.style.opacity = visible;
    cue.style.visibility = visible > 0 ? "visible" : "hidden";
    if (visible > 0) {
      const drift = (p - start) / (end - start) - 0.5;
      const x = (i === 1 ? -1 : i === 3 ? 1 : 0) * (1 - enter) * 54;
      const y = (1 - enter) * 36 - leave * 32 - drift * 18;
      cue.style.transform =
        "translate3d(" +
        x +
        "px," +
        y +
        "px,0) scale(" +
        (1 + drift * 0.045) +
        ")";
    }
  });
  timeline.value = p;
  if (playback < 0 && active === 0 && films[0].readyState >= 2 && !still)
    story.classList.add("ready");
  const bounds = fleet.getBoundingClientRect();

  if (bounds.top > innerHeight * 1.35 || bounds.bottom < -innerHeight) return;
  const destination = reduced.matches ? manual + 0.5 : progressOf(fleet) * 3;
  if (reduced.matches || Math.abs(destination - fleetPosition) < 0.00025)
    fleetPosition = destination;
  else {
    fleetPosition +=
      (destination - fleetPosition) * (1 - Math.exp(-elapsed / 115));
    schedule();
  }
  const position = fleetPosition;
  const model = Math.min(2, Math.floor(position));
  if (current !== model) {
    current = model;
    tabs.forEach((tab, i) =>
      tab.setAttribute("aria-pressed", String(i === model)),
    );
    fleet.querySelector("h2").textContent = "Mercedes-Benz " + names[model];
    fleet.querySelector(".description").textContent = tr(
      details[model],
      [
        "Electric sedan for meetings and private rides.",
        "For families with luggage or colleagues sharing a ride.",
        "For groups travelling to hotels and events.",
      ][model],
    );
    one(".facts").textContent =
      capacity[model] +
      tr(" passagerer · ", " passengers · ") +
      [2, 5, 12][model] +
      tr(" kufferter · ", " bags · ") +
      tr(
        ["Klimaanlæg", "Skydedøre", "Højt tag"][model],
        ["Climate control", "Sliding doors", "High roof"][model],
      ) +
      " · Demo";
    one("[data-car]").textContent =
      tr("Vælg ", "Select ") + names[model] + " ↗";
  }
  modeButton.hidden = model !== 2;
  controls.querySelector("span").hidden = model === 2;
  const modeTitle = studio ? "360° ↗" : tr("Fotos", "Photos");
  if (modeButton.textContent !== modeTitle) modeButton.textContent = modeTitle;
  const boundary = Math.abs(position - Math.round(position));
  const strength =
    position > 0.5 && position < 2.5
      ? 0.52 + 0.48 * smooth(clamp(boundary / 0.15))
      : 1;
  for (const item of fleet.querySelectorAll("h2,.description,.facts")) {
    item.style.opacity = strength;
    item.style.transform =
      "translateY(" +
      (position - model < 0.5 ? 1 : -1) * 10 * (1 - strength) +
      "px)";
  }
  vehicles.forEach((img, i) => {
    const local = position - i;
    const mix = reduced.matches
      ? Number(model === i)
      : smooth(
          clamp(
            Math.min(
              i === 0 ? 1 : (local + 0.21) / 0.42,
              i === 2 ? 1 : (1.21 - local) / 0.42,
            ),
          ),
        );
    img.style.opacity = mix;
    if (local < -0.48 || local > 1.48) return;
    const progress = reduced.matches ? 0 : clamp((local - 0.22) / 0.56);
    const gallery = i === 2 && studio;
    const photoIndex = (Math.round(progress * 5) + photoOffset) % 5;
    const index = gallery
      ? studioAngles[photoIndex]
      : (4 + Math.round(progress * 36) + offsets[i]) % 36;
    const url = gallery
      ? "fleet/black-" + blackViews.get(index)[0] + ".webp"
      : source(i, index);
    const frame = load(url);
    if (
      frame.complete &&
      frame.naturalWidth &&
      img.getAttribute("src") !== url
    ) {
      if (
        i === 2 &&
        mix > 0.95 &&
        !reduced.matches &&
        (gallery || img.classList.contains("original"))
      ) {
        const previous = img.cloneNode();
        previous.removeAttribute("loading");
        previous.alt = "";
        previous.classList.add("previous");
        img.after(previous);
        previous.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 240,
          easing: "ease-out",
        }).onfinish = () => previous.remove();
        img.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 240,
          easing: "ease-out",
        });
      }
      img.src = url;
      displayed[i] = index;
      if (i === 2) img.classList.toggle("original", gallery);
    }
    if (gallery)
      for (const view of blackViews.values())
        load("fleet/black-" + view[0] + ".webp");
    else
      for (const step of [-1, 1, -2, 2, -3, 3])
        load(source(i, (index + step + 36) % 36));
    const shift = (local < 0.5 ? 1 : -1) * (1 - mix);
    const original =
      i === 2 &&
      img.classList.contains("original") &&
      blackViews.get(displayed[i]);
    if (i === 2) img.classList.toggle("original", Boolean(original));
    const [dx, dy] = original ? original.slice(1) : alignment[i][displayed[i]];
    const size = modelScale[i] * (1 - (1 - mix) * 0.18);
    img.style.transform = `translate3d(${shift * 52}%,0,0) scale(${size}) translate(${dx / 19.2}%,${dy / 10.8}%)`;
  });
}
let pending = false;
function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    paint();
  });
}
tabs.forEach(
  (tab, i) =>
    (tab.onclick = () => {
      manual = i;
      if (!reduced.matches)
        scrollTo({
          top:
            scrollY +
            fleet.getBoundingClientRect().top +
            ((fleet.offsetHeight - fleet.firstElementChild.offsetHeight) *
              (i + 0.22)) /
              3,
          behavior: "smooth",
        });
      schedule();
    }),
);
controls.querySelectorAll("button:not(.view-mode)").forEach(
  (button, i) =>
    (button.onclick = () => {
      if (current < 0) return;
      turn(i ? 1 : -1);
    }),
);
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", schedule);
reduced.addEventListener("change", () => {
  setupFilms();
  schedule();
});
paint();

for (const film of films) {
  for (const event of ["loadeddata", "seeked"])
    film.addEventListener(event, schedule);
}

setupFilms();
const surface = document.querySelector(".vehicles");
let startX;
surface.onpointerdown = (e) => {
  if (current < 0) return;
  surface.setPointerCapture(e.pointerId);
  startX = e.clientX;
};
surface.onpointermove = (e) => {
  if (!surface.hasPointerCapture(e.pointerId) || current < 0) return;
  const step = galleryMode() ? 64 : 12;
  const delta = Math.trunc((e.clientX - startX) / step);
  if (!delta) return;
  turn(delta);
  startX += delta * step;
  schedule();
};

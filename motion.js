const story = document.querySelector(".story");
const fleet = document.querySelector(".salon");
const films = [...document.querySelectorAll(".film")];
const vehicles = [...document.querySelectorAll(".machine img")];
const tabs = [...document.querySelectorAll(".chooser button")];
const controls = document.querySelector(".controls");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const names = ["EQE", "V-Class"];
const series = ["295121", "447815"];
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
];
const clamp = (n) => Math.max(0, Math.min(1, n));
const smooth = (n) => n * n * (3 - 2 * n);
let current = 0;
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
    image.onload = async () => {
      try {
        await image.decode();
        image.decoded = true;
        schedule();
      } catch {
        pool.delete(url);
      }
    };
    image.src = url;
    pool.set(url, image);
    if (pool.size > 30) pool.delete(pool.keys().next().value);
  }
  const image = pool.get(url);
  pool.delete(url);
  pool.set(url, image);
  return image;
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
  const before = story.getBoundingClientRect().bottom;
  story.classList.add("poster");
  if (before <= 1) {
    const shift = story.getBoundingClientRect().bottom - before;
    if (shift) window.scrollBy({top:shift,behavior:"instant"});
  }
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
  const index = failed || reduced.matches ? 0 : Number(scrollFilmProgress() >= 272 / 546);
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
    if (i !== (playback >= 0 ? playback : Number(scrollFilmProgress() >= 272 / 546)))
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
    if (i === playback || i === 0 || scrollFilmProgress() >= 272 / 546) usePoster();
  });
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopFilm();
});
one("#lang").addEventListener("click", updateWatch);
const introBar = document.querySelector(".bar");
const ignition = story.querySelector(".ignition");
// Match the cover crop of the first frame, including mobile framing.
const lights = ignition.querySelector("svg");
function alignLights() {
  const film = films[0];
  const box = film.getBoundingClientRect();
  const scene = ignition.parentElement.getBoundingClientRect();
  const scale = Math.max(box.width / 960, box.height / 540);
  const [x,y] = getComputedStyle(film).objectPosition.split(" ").map(parseFloat);
  Object.assign(lights.style, {
    width: 960 * scale + "px",
    height: 540 * scale + "px",
    left: box.left - scene.left + (box.width - 960 * scale) * x / 100 + "px",
    top: box.top - scene.top + (box.height - 540 * scale) * y / 100 + "px",
  });
}
new ResizeObserver(alignLights).observe(films[0]);
addEventListener("resize", alignLights);
alignLights();
const introLength = 0.046;
function scrollFilmProgress() {
  return clamp((playhead - introLength) / (1 - introLength));
}
function revealIntro(p, still) {
  // Let the lamps reach full intensity before the studio lights come up.
  const t = still || playback >= 0 ? 1 : clamp(playhead / introLength);
  const spark = smooth(clamp(t / 0.34));
  const reveal = smooth(clamp((t - 0.27) / 0.73));
  const fade = smooth(clamp((t - 0.44) / 0.56));
  const nav = still ? 1 : (document.body.classList.contains("returning") ? 1 : reveal) * (1 - smooth(clamp((p - 0.055) / 0.08)));
  ignition.style.setProperty("--reveal", reveal);
  ignition.style.setProperty("--spark", spark);
  ignition.style.setProperty("--lamp-opacity", (0.64 + 0.36 * spark) * (1 - fade));
  ignition.hidden = reveal === 1;
  // Trigger once per reveal, even if the visitor pauses midway.
  if (t >= 0.39 || document.body.classList.contains("returning")) introBar.classList.add("lit");
  else if (t < 0.27) introBar.classList.remove("lit");
  introBar.style.setProperty("--nav-light", nav);
  introBar.classList.toggle("dimmed", nav < 0.1);
}
let lastTick = 0;
let velocity = 0;
function paint(now = performance.now()) {
  const still = reduced.matches || story.classList.contains("poster");
  const target = still ? 0 : progressOf(story);
  const elapsed = Math.min(42, now - lastTick);
  lastTick = now;
  if (still || Math.abs(target - playhead) < 0.0003) {
    playhead = target;
    velocity = 0;
  }
  else {
    // Critically damped motion, with no overshoot on direction changes.
    const delta = playhead - target;
    if (velocity * delta > 0) velocity = 0;
    const decay = Math.exp(-elapsed / 85);
    const slope = velocity + delta / 85;
    playhead = target + (delta + slope * elapsed) * decay;
    velocity = (velocity - slope * elapsed / 85) * decay;
    schedule();
  }
  if (
    playback >= 0 &&
    story.getBoundingClientRect().bottom < innerHeight * 0.45
  )
    stopFilm();
  if (playback >= 0 && !films[playback].paused && !document.hidden) schedule();
  const p =
    playback >= 0
      ? clamp((films[playback].currentTime * 24 + (playback ? 272 : 0)) / 546)
      : scrollFilmProgress();
  revealIntro(p, still);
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
      const time = Math.min((local + 0.25) / 24, film.duration - 0.001);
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
  drawCars();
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
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", schedule);
reduced.addEventListener("change", () => {
  setupFilms();
  schedule();
});
for (const film of films) {
  for (const event of ["loadeddata", "seeked"])
    film.addEventListener(event, schedule);
}

setupFilms();
const machines = [...fleet.querySelectorAll(".machine")];
const ride = one(".chooseRide");

const collection = one(".collection");
const spinOffsets = [0, 0];
const spin = [0, 0];
const layers = vehicles.map((base) => {
  const next = base.cloneNode(false);
  next.alt = "";
  next.style.opacity = "0";
  next.style.mixBlendMode = "plus-lighter";
  base.parentElement.style.isolation = "isolate";
  base.after(next);
  return [base, next];
});
function setAngle(model, layer, index, image) {
  if (layer.src === image.src && layer.style.transform) return;
  const [x, y] = alignment[model][index];
  layer.src = image.src;
  layer.style.transform = `translate(${x / 19.2}%,${y / 10.8}%)`;
}
let scrollPosition = 0;
let lastDraw = 0;
let blend = 0;
let idleStep = 0;
let idleTimer;
function rest() {
  clearTimeout(idleTimer);
  if (idleStep) {
    idleStep = 0;
    schedule();
  }
  if (reduced.matches || document.hidden || fleet.matches(":active")) return;
  idleTimer = setTimeout(() => {
    const rect = fleet.getBoundingClientRect();
    if (rect.top > 1 || rect.bottom < innerHeight - 1 || reduced.matches) return;
    // One small turn using actual neighbouring frames, then hold.
    idleStep = 1;
    schedule();
  }, 6500);
}
for (const event of ["scroll", "pointerdown", "pointerup", "keydown"])
  addEventListener(event, rest, { passive: true });
document.addEventListener("visibilitychange", rest);
reduced.addEventListener("change", rest);
rest();
function refreshSalon() {
  fleet.dataset.focus = String(current);
  tabs.forEach((tab, i) =>
    tab.setAttribute("aria-pressed", String(i === current)),
  );
  machines.forEach((car, i) => (car.inert = i !== current));
  fleet.querySelector("h2").textContent = names[current];
  one(".vehicleName").textContent = "Mercedes-Benz " + names[current];
  one(".spec").textContent =
    capacity[current] +
    tr(" passagerer  ·  ", " passengers  ·  ") +
    [2, 5][current] +
    tr(" kufferter", " bags");
  ride.textContent = "Book " + names[current] + " ↗";
  if (typeof decorateActions === "function") decorateActions();
}
tabs.forEach(
  (tab, i) =>
    (tab.onclick = () => {
      if (reduced.matches) {
        current = i;
        refreshSalon();
        schedule();
        return;
      }
      const start = scrollY + collection.getBoundingClientRect().top;
      scrollTo({
        top:
          start +
          (collection.offsetHeight - fleet.offsetHeight) * (i === 0 ? 0 : 0.58),
        behavior: "smooth",
      });
    }),
);
function drawCars() {
  const box = collection.getBoundingClientRect();
  if (box.top > innerHeight * 1.35 || box.bottom < 0) return;
  const target = reduced.matches
    ? current
    : clamp(-box.top / Math.max(1, box.height - fleet.offsetHeight));
  const now = performance.now();
  const elapsed = Math.min(120, now - lastDraw);
  lastDraw = now;
  if (reduced.matches || Math.abs(target - scrollPosition) < 0.0003)
    scrollPosition = target;
  else {
    scrollPosition += (target - scrollPosition) * (1 - Math.exp(-elapsed / 95));
    schedule();
  }
  const progress = scrollPosition;
  const model = Number(progress >= 0.5);
  if (model !== current) {
    current = model;
    refreshSalon();
  }
  // Settle visually even when the scroll position stops halfway.
  if (reduced.matches || Math.abs(current - blend) < .001) blend = current;
  else {
    blend += Math.sign(current - blend) * Math.min(elapsed / 510, Math.abs(current - blend));
    schedule();
  }
  const mix = smooth(blend);
  fleet.style.setProperty("--light-x", (38 + mix * 24) + "%");
  const title = fleet.querySelector("h2");
  const label = names[Number(mix >= .5)];
  if (title.textContent !== label) title.textContent = label;
  title.style.opacity = Math.abs(1 - 2 * mix);
  title.style.filter = "blur(" + (1 - Math.abs(1 - 2 * mix)) * 7 + "px)";
  title.style.transform = "translateY(" + (mix - Number(mix >= .5)) * -50 + (reduced.matches ? 0 : (progress - .5) * 24) + "px)";
  machines.forEach((car, i) => {
    const alpha = i ? mix : 1 - mix;
    car.style.opacity = alpha;
    const direction = i ? 1 : -1;
    car.style.transform = `translate3d(${direction * (1 - alpha) * 62}%,0,0) scale(${1 - (1 - alpha) * 0.15})`;
    if ((!i && progress > 0.68) || (i && progress < 0.32)) return;
    const phase = clamp((progress - (i ? 0.59 : 0.035)) / 0.375);
    const desired = spinOffsets[i] + idleStep + (1 - alpha) * 2;
    const difference = desired - spin[i];
    if (reduced.matches || Math.abs(difference) < 0.002) spin[i] = desired;
    else {
      spin[i] += difference * (1 - Math.exp(-elapsed / 58));
      schedule();
    }
    const angle = ((4 + phase * 36 + spin[i]) % 36 + 36) % 36;
    const index = Math.floor(angle);
    const next = (index + 1) % 36;
    const first = load(source(i, index));
    const second = load(source(i, next));
    for (const step of [-1, 2, -2, 3, -3, 4])
      load(source(i, (index + step + 36) % 36));
    if (!first.decoded && !second.decoded) return;
    const [base, overlay] = layers[i];
    if (first.decoded) setAngle(i, base, index, first);
    if (second.decoded) setAngle(i, overlay, next, second);
    const fraction = !first.decoded ? 1 : !second.decoded ? 0 : angle - index;
    car.dataset.angle = Math.round(angle) % 36;
    car.style.setProperty("--offset", Math.sin(angle * Math.PI / 18) * 1.4 + "%");
    base.style.opacity = 1 - fraction;
    overlay.style.opacity = fraction;
  });
}
function rotate(delta) {
  spinOffsets[current] += delta;
  schedule();
}
controls
  .querySelectorAll("button")
  .forEach((button, i) => (button.onclick = () => rotate(i ? 1 : -1)));
machines.forEach((car, i) => {
  car.dataset.angle = "4";
  let origin;
  car.onpointerdown = (e) => {
    origin = e.clientX;

    car.setPointerCapture(e.pointerId);
  };
  car.onpointermove = (e) => {
    if (!car.hasPointerCapture(e.pointerId)) return;
    const step = Math.max(9, Math.min(18, car.clientWidth / 32));
    const delta = (e.clientX - origin) / step;
    if (!delta || (reduced.matches && Math.abs(delta) < 1)) return;

    const move = reduced.matches ? Math.trunc(delta) : delta;
    rotate(move);
    origin += move * step;
  };
  car.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      rotate(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
});
refreshSalon();
paint();

// Each entry is one fictional symbol, repeated for seamless looping.
const symbols = [
  '<path d="M5 43 23 7l7 14-11 22zm23 0 12-24 12 24z"/>',
  '<circle cx="23" cy="27" r="16" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="38" cy="27" r="16" fill="none" stroke="currentColor" stroke-width="5"/>',
  '<path d="M5 14 29 4l24 10-24 10zm0 12 7-3 17 7 17-7 7 3-24 11zm0 12 7-3 17 7 17-7 7 3-24 11z"/>',
  '<path d="M29 2Q32 24 55 27Q32 30 29 52Q26 30 3 27Q26 24 29 2"/>',
  '<path d="M7 46V23Q7 7 23 7h6v17Q29 46 7 46M34 46V24Q34 7 51 7v21q0 18-17 18"/>',
  '<path fill-rule="evenodd" d="M30 2 54 26 30 50 6 26zm0 11L17 26l13 13 13-13zM30 20l6 6-6 6-6-6z"/>',
  '<path d="M2 42 17 10h10L12 42zm16 0 15-32h10L28 42zm16 0 15-32h10L44 42z"/>',
];
const marks = one(".marks");
marks.innerHTML = symbols
  .map(
    (symbol) =>
      '<svg viewBox="0 0 60 54" fill="currentColor">' + symbol + "</svg>",
  )
  .join("")
  .repeat(2);
const pauseMarks = one(".pauseMarks");
let stopped = reduced.matches;
function carousel() {
  marks.style.animationPlayState = stopped ? "paused" : "running";
  pauseMarks.textContent = stopped ? "▶" : "Ⅱ";
  pauseMarks.setAttribute(
    "aria-label",
    stopped ? tr("Start logoer", "Play logos") : "Pause",
  );
}
pauseMarks.onclick = () => {
  stopped = !stopped;
  carousel();
};
reduced.addEventListener("change", () => {
  stopped = reduced.matches;
  carousel();
});
one("#lang").addEventListener("click", carousel);
carousel();

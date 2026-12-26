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
const cabin = one("#cabin"),
  pano = one(".panorama"),
  inside = one(".inside");
const views = [
  ["shot2.webp", "photo3.webp"],
  ["vpic4.webp", "vpic0.webp"],
];
const viewButtons = [
  ...document.querySelectorAll(".cabChoices button:not(#cabBook)"),
];
let entering = false,
  pan = 50;
function setView(i) {
  pano.src = views[current][i];
  pan = 50;
  pano.style.objectPosition = "50% 50%";
  viewButtons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  if (!reduced.matches)
    pano.animate(
      [
        { opacity: 0.25, transform: "scale(1.09)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 480, easing: "ease-out" },
    );
}
viewButtons.forEach((b, i) => (b.onclick = () => setView(i)));
const room = one(".room");
let last;
room.onpointerdown = (e) => {
  last = e.clientX;
  room.setPointerCapture(e.pointerId);
};
room.onpointermove = (e) => {
  if (!room.hasPointerCapture(e.pointerId)) return;
  pan = Math.max(0, Math.min(100, pan + (last - e.clientX) * 0.18));
  last = e.clientX;
  pano.style.objectPosition = pan + "% 50%";
};
function travelToRear() {
  const start = performance.now(),
    initial = angle;
  const steps = ((18 - initial + 54) % 36) - 18;
  for (let i = 0; i <= Math.abs(steps); i++)
    load(source(current, (initial + Math.sign(steps) * i + 36) % 36));
  return new Promise((resolve) => {
    function tick(now) {
      const t = clamp((now - start) / 820);
      angle = (initial + Math.round(steps * smooth(t)) + 36) % 36;
      drawCars();
      if (t < 1) requestAnimationFrame(tick);
      else resolve();
    }
    requestAnimationFrame(tick);
  });
}
inside.onclick = async () => {
  if (entering) return;
  entering = true;
  if (current < 0) focusModel(0);
  const model = current;
  const image = vehicles[model];
  const initial = angle;
  try {
    fleet.classList.add("entering");
    fleet.querySelector(".turntable").inert = true;
    tabs.forEach((b) => (b.disabled = true));
    inside.disabled = true;
    setView(0);
    const loaded = pano.decode().catch(() => {});
    if (!reduced.matches) {
      await Promise.all([travelToRear(), loaded]);
      await load(source(model, 18))
        .decode()
        .catch(() => {});
      drawCars();
      if (
        fleet.getBoundingClientRect().bottom < 0 ||
        document.querySelector("dialog[open]")
      )
        return;
      const box = image.getBoundingClientRect();
      const x = box.left + box.width * 0.5;
      const y = box.top + box.height * (model === 0 ? 0.37 : 0.29);
      const zoom = document.createElement("div");
      zoom.style.cssText =
        "position:fixed;inset:0;pointer-events:none;z-index:20;overflow:hidden";
      const clone = image.cloneNode();
      clone.style.cssText = `position:absolute;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;transform-origin:50% ${model === 0 ? 37 : 29}%;`;
      zoom.append(clone);
      document.body.append(zoom);
      image.style.visibility = "hidden";
      const push = clone.animate(
        [
          { transform: "scale(1)" },
          {
            transform: `translate(${innerWidth / 2 - x}px,${innerHeight / 2 - y}px) scale(12)`,
          },
        ],
        {
          duration: 840,
          easing: "cubic-bezier(.58,.04,.79,.43)",
          fill: "forwards",
        },
      );
      zoom.animate(
        [{ backgroundColor: "transparent" }, { backgroundColor: "#060708" }],
        { duration: 570, fill: "forwards" },
      );
      await push.finished;
      zoom.remove();
      image.style.visibility = "";
    }
    if (one("dialog[open]")) return;
    one(".cabNav strong").textContent = "Mercedes-Benz " + names[model];
    cabin.showModal();
    if (!reduced.matches) {
      pano.animate(
        [
          { opacity: 0, transform: "perspective(900px) translateZ(-160px)" },
          { opacity: 1, offset: 0.34 },
          { opacity: 1, transform: "perspective(900px) translateZ(0px)" },
        ],
        { duration: 820, easing: "cubic-bezier(.18,.7,.25,1)" },
      );
    }
  } finally {
    angle = initial;
    schedule();
    inside.disabled = false;
    entering = false;
    fleet.querySelector(".turntable").inert = false;
    tabs.forEach((b) => (b.disabled = false));
    fleet.classList.remove("entering");
  }
};
one("#exitCab").onclick = () => cabin.close();
one("#cabBook").onclick = () => {
  cabin.close();
  ride.click();
};
const choose = one("#tripChoice"),
  slider = one("#scrub"),
  play = one("#playRoute");
trips.forEach((t) => choose.add(new Option(t.from + " → " + t.to)));
let map,
  line,
  marker,
  points,
  lengths,
  travel = 0,
  following = true,
  playing = !reduced.matches,
  visible = false,
  raf = 0,
  previousTime = 0;
function mapLabels() {
  play.textContent = playing ? "Ⅱ" : "▶";
  play.setAttribute(
    "aria-label",
    playing ? "Pause" : tr("Start tur", "Start drive"),
  );
  one("#follow").setAttribute("aria-pressed", following);
  one("#overview").setAttribute("aria-pressed", !following);
  choose.setAttribute("aria-label", tr("Rute", "Route"));
}
function renderPosition() {
  const length = lengths[lengths.length - 1];
  const distance = travel * length;
  let end = 1;
  while (end < lengths.length - 1 && lengths[end] < distance) end++;
  const f =
    (distance - lengths[end - 1]) / (lengths[end] - lengths[end - 1] || 1);
  const a = points[end - 1],
    b = points[end];
  const position = L.latLng(
    a.lat + (b.lat - a.lat) * f,
    a.lng + (b.lng - a.lng) * f,
  );
  marker.setLatLng(position);
  if (following) {
    const xy = map.latLngToContainerPoint(position),
      size = map.getSize();
    if (
      Math.abs(xy.x - size.x / 2) > size.x * 0.19 ||
      Math.abs(xy.y - size.y / 2) > size.y * 0.18
    )
      map.panTo(position, { animate: !reduced.matches, duration: 0.6 });
  }
  slider.value = Math.round(travel * 1000);
  one("#distance").textContent =
    (distance / 1000).toLocaleString(english ? "en" : "da", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }) + " km";
}
function focusRoute() {
  if (!map) return;
  map.stop();
  if (following)
    map.setView(marker.getLatLng(), choose.selectedIndex === 1 ? 13 : 15, {
      animate: false,
    });
  else
    map.fitBounds(line.getBounds(), {
      paddingTopLeft: [32, 85],
      paddingBottomRight: [32, 32],
      animate: false,
    });
  mapLabels();
}
function selectRoute() {
  const index = choose.selectedIndex;
  points = roads[index].map(([lng, lat]) => L.latLng(lat, lng));
  lengths = [0];
  for (let i = 1; i < points.length; i++)
    lengths.push(lengths[i - 1] + points[i].distanceTo(points[i - 1]));
  travel = 0;
  previousTime = 0;
  line.setLatLngs(points);
  marker.setLatLng(points[0]);
  focusRoute();
  renderPosition();
}
function animateRoute(now) {
  raf = 0;
  if (!visible || !playing || document.hidden) return;
  if (previousTime)
    travel = Math.min(
      1,
      travel +
        Math.min(80, now - previousTime) /
          (choose.selectedIndex === 1 ? 90000 : 52000),
    );
  previousTime = now;
  renderPosition();
  if (travel >= 1) {
    playing = false;
    mapLabels();
    return;
  }
  raf = requestAnimationFrame(animateRoute);
}
function resumeRoute() {
  previousTime = 0;
  if (!raf && visible && playing) raf = requestAnimationFrame(animateRoute);
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible) return;
  if (!map) {
    map = L.map("map", {
      scrollWheelZoom: false,
      zoomControl: false,
      dragging: !L.Browser.mobile,
      attributionControl: true,
    }).setView([55.66, 12.59], 13);
    map.attributionControl.setPrefix(false);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · OSRM',
    }).addTo(map);
    line = L.polyline([], { color: "#469aff", weight: 5, opacity: 0.95 }).addTo(
      map,
    );
    marker = L.marker([0, 0], {
      icon: L.divIcon({ className: "carPin", iconSize: [20, 20] }),
      interactive: false,
    }).addTo(map);
    map.on("dragstart", () => {
      following = false;
      mapLabels();
    });
    selectRoute();
  }
  resumeRoute();
}).observe(one("#map"));
one("#follow").onclick = () => {
  following = true;
  focusRoute();
};
one("#overview").onclick = () => {
  following = false;
  focusRoute();
};
play.onclick = () => {
  if (travel === 1) travel = 0;
  playing = !playing;
  mapLabels();
  resumeRoute();
};
slider.oninput = () => {
  playing = false;
  travel = Number(slider.value) / 1000;
  mapLabels();
  renderPosition();
};
choose.onchange = () => {
  playing = !reduced.matches;
  selectRoute();
  resumeRoute();
};
one("#routeBook").onclick = () =>
  one("#trips").children[choose.selectedIndex].click();
one("#lang").addEventListener("click", () => {
  labelLight();
  mapLabels();
});
document.addEventListener("visibilitychange", resumeRoute);
reduced.addEventListener("change", () => {
  if (reduced.matches) {
    playing = false;
    mapLabels();
  }
});
mapLabels();

const one = (selector) => document.querySelector(selector);
let english = false;
const tr = (da, en) => (english ? en : da);
const capacity = [3, 6];
const services = [
  [
    "Lufthavnstransfer",
    "Airport transfer",
    "Angiv flynummeret, så chaufføren kan følge din ankomst til Kastrup.",
    "Share your flight number so your chauffeur can follow your arrival at Copenhagen Airport.",
  ],
  [
    "Erhvervskørsel",
    "Business travel",
    "En chauffør til hele dagens møder, også når adresserne ændrer sig.",
    "Keep the same chauffeur between meetings, even when the addresses change.",
  ],
  [
    "VIP-kørsel",
    "VIP travel",
    "Aftal en diskret indgang og et præcist tidspunkt med chaufføren.",
    "Agree on a discreet entrance and a precise pickup time with your chauffeur.",
  ],
  [
    "Privat transfer",
    "Private transfer",
    "Fra hotellet til middagen og videre hjem, med plads til ekstra stop.",
    "From the hotel to dinner and home again, with stops along the way.",
  ],
];
const questions = [
  [
    "Hvor meget bagage kan vi tage med?",
    "How much luggage can we bring?",
    "Regn med to kufferter i EQE og fem i V-Class. Kontakt os før turen om barnevogne eller stor bagage.",
    "Allow two suitcases in the EQE and five in the V-Class. Contact us about prams or oversized luggage.",
  ],
  [
    "Hvor mødes vi i Kastrup?",
    "Where do we meet at the airport?",
    "I ankomsthallen i Terminal 3. Se efter skiltet med dit navn.",
    "In the Terminal 3 arrivals hall. Look for your name sign.",
  ],
  [
    "Hvad hvis flyet er forsinket?",
    "What if my flight is delayed?",
    "Med flynummeret justerer vi afhentningen. Der er 60 minutters ventetid fra landing.",
    "With your flight number we adjust pickup and include 60 minutes from landing.",
  ],
  [
    "Kan jeg afbestille?",
    "Can I cancel?",
    "Afbestil gratis indtil 24 timer før turen. Derefter betales halvdelen af prisen.",
    "Cancel free up to 24 hours before pickup. Later cancellations cost half the fare.",
  ],
  [
    "Kan jeg bestille en returtur?",
    "Can I arrange a return?",
    "Planlæg ud- og hjemrejsen som to separate ture.",
    "Plan the outward and return journeys separately.",
  ],
];
const reviews = [
  [
    "“Da vi kom ud med bagagen, stod vores chauffør allerede klar med vores navn.”",
    "“By the time we came through with our bags, our chauffeur was waiting with our name.”",
    "Clara · Kastrup — Nyhavn",
  ],
  [
    "“Tre møder i to byer. Vi kunne forberede os i bilen mellem hvert stop.”",
    "“Three meetings in two cities. We could prepare in the car between stops.”",
    "Oliver · København — Malmö",
  ],
];
let quote = 0;
function review() {
  one("blockquote").textContent = reviews[quote][+english];
  one(".quotes p").textContent = reviews[quote][2];
}
document.querySelectorAll(".quotes button").forEach(
  (b, i) =>
    (b.onclick = () => {
      quote = (quote + (i ? 1 : -1) + reviews.length) % reviews.length;
      review();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        for (const el of document.querySelectorAll(".quotes blockquote, .quotes p"))
          el.animate([{opacity:0,translate:"0 9px"},{opacity:1,translate:"0 0"}],
                     {duration:460,easing:"ease-out"});
    }),
);
const dialog = one("dialog"),
  form = one("form"),
  fields = form.elements,
  summary = one("#summary");
const trips = [
  {
    from: "CPH Airport",
    to: "Nyhavn",
    minutes: "25–35",
    fare: [675, 895],
  },
  {
    from: "København H",
    to: "Malmö Central",
    minutes: "45–60",
    fare: [1495, 1895],
  },
  {
    from: "CPH Airport",
    to: "København H",
    minutes: "20–30",
    fare: [625, 845],
  },
];
function renderTrips() {
  const root = one("#trips");
  root.replaceChildren();
  trips.forEach((trip) => {
    const button = document.createElement("button");
    button.innerHTML =
      "<strong>" +
      trip.from +
      " → " +
      trip.to +
      "</strong><span>" +
      trip.minutes +
      " min · " +
      tr("fra ", "from ") +
      trip.fare[0] +
      " DKK</span><i>↗</i>";
    button.onclick = () => {
      fields.from.value = trip.from;
      fields.to.value = trip.to;
      fields.service.selectedIndex = trip.from === "CPH Airport" ? 0 : 3;
      fields.flightCode.value = "";
      book();
    };
    root.append(button);
  });
}
function showFare() {
  one("#flight").hidden = fields.service.selectedIndex !== 0;
  const trip = trips.find(
    (t) =>
      t.from.toLowerCase() === fields.from.value.trim().toLowerCase() &&
      t.to.toLowerCase() === fields.to.value.trim().toLowerCase(),
  );
  const fare = trip?.fare[fields.car.selectedIndex];
  one("#fare").textContent = fare
    ? tr("Demopris · ", "Demo fare · ") +
      fare +
      " DKK · " +
      trip.minutes +
      " min"
    : tr("Pris efter aftale · Demo", "Quote on request · Demo");
}
function render() {
  renderTrips();
  document.documentElement.lang = tr("da", "en");
  one("#lang").textContent = tr("EN", "DA");
  document.querySelectorAll("[data-en]").forEach((node) => {
    node.dataset.da ??= node.textContent;
    node.textContent = tr(node.dataset.da, node.dataset.en);
  });
  document.title = tr(
    "Nordic Chauffeur Service — Privat chauffør i København",
    "Nordic Chauffeur Service — Private chauffeur in Copenhagen",
  );
  one(".close").setAttribute("aria-label", tr("Luk", "Close"));
  one(".controls button").setAttribute(
    "aria-label",
    tr("Forrige vinkel", "Previous angle"),
  );
  one(".controls button:last-child").setAttribute(
    "aria-label",
    tr("Næste vinkel", "Next angle"),
  );
  one(".chooser").setAttribute("aria-label", tr("Vælg model", "Select model"));
  one(".city h2").textContent = tr(
    "På begge sider af Øresund.",
    "On both sides of the Sound.",
  );
  const selected = fields.service.selectedIndex;
  fields.service.replaceChildren(
    ...services.map((row) => new Option(row[+english])),
  );
  fields.service.selectedIndex = Math.max(0, selected);
  for (const [selector, rows] of [
    [".routes", services],
    ["#questions", questions],
  ]) {
    const root = one(selector);
    root.replaceChildren();
    rows.forEach((row, i) => {
      const detail = document.createElement("details");
      detail.name = selector;
      detail.innerHTML =
        "<summary>" +
        row[+english] +
        "</summary><p>" +
        row[2 + Number(english)] +
        "</p>";
      if (rows === services) {
        const button = document.createElement("button");
        button.textContent = tr("Vælg tjeneste ↗", "Select service ↗");
        button.onclick = () => {
          fields.service.selectedIndex = i;
          book();
        };
        detail.append(button);
        detail.ontoggle = () => {
          if (!detail.open) return;
          const photo = one("#tjenester img");
          const src = ["shot6.webp", "shot7.webp", "shot4.webp", "shot5.webp"][i];
          photo.dataset.request = src;
          if (photo.getAttribute("src") === src) return;
          const preload = new Image();
          preload.src = src;
          preload.decode().then(() => {
            if (!detail.isConnected || photo.dataset.request !== src) return;
            if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
              const old = photo.cloneNode();
              old.alt = "";
              old.className = "outgoing";
              photo.parentNode.append(old);
              old.animate([{opacity:1}, {opacity:0}], {duration:420, fill:"forwards"})
                .finished.then(() => old.remove());
            }
            photo.loading = "eager";
            photo.src = src;
            photo.classList.remove("unfold");
            void photo.offsetWidth;
            photo.classList.add("unfold");
          }).catch(() => {
            if (photo.dataset.request === src) photo.src = src;
          });
        };
        detail.open = i === 0;
      }
      root.append(detail);
    });
  }
  review();
}
render();
one("#lang").onclick = () => {
  english = !english;
  render();
  refreshSalon();
  paint();
};
one(".menu").onclick = () => {
  const open = one("nav").classList.toggle("open");
  one(".menu").setAttribute("aria-expanded", open);
};
function closeNav() {
  one("nav").classList.remove("open");
  one(".menu").setAttribute("aria-expanded", "false");
}
one("nav").onclick = closeNav;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeNav();
});
function availability() {
  const people = Number(fields.count.value);
  Array.from(fields.car.options).forEach(
    (o, i) => (o.disabled = people > capacity[i]),
  );
  if (fields.car.selectedIndex < 0 || fields.car.selectedOptions[0].disabled)
    fields.car.selectedIndex = capacity.findIndex((n) => n >= people);
}
fields.count.oninput = availability;
function nowCph() {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Copenhagen",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date());
  return parts.replace(" ", "T");
}
function editTrip() {
  dialog.scrollTop = 0;
  form.hidden = false;
  summary.hidden = true;
  one("#edit").hidden = one("#confirm").hidden = false;
}
function book() {
  editTrip();
  availability();
  fields.date.min = nowCph().slice(0, 10);
  fields.time.setCustomValidity("");
  fields.to.setCustomValidity("");
  showFare();
  dialog.showModal();
  dialog.scrollTop = 0;
}
document.querySelectorAll("[data-book]").forEach(
  (b) =>
    (b.onclick = (e) => {
      e.preventDefault();
      if (b.hasAttribute("data-car")) {
        if (current < 0) return;
        fields.count.value = Math.min(
          capacity[current],
          Math.max(1, Number(fields.count.value)),
        );
        fields.car.selectedIndex = current;
      }
      book();
    }),
);
one(".close").onclick = () => dialog.close();
one("#edit").onclick = editTrip;
one("#confirm").onclick = () => {
  one("#summary p").textContent = tr(
    "Demo afsluttet. Ingen tur er bestilt.",
    "Demo complete. No ride was booked.",
  );
  one("#edit").hidden = one("#confirm").hidden = true;
  form.reset();
};
form.oninput = () => {
  showFare();
  fields.time.setCustomValidity("");
  fields.to.setCustomValidity("");
};
form.onsubmit = (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form));
  if (f.date + "T" + f.time <= nowCph())
    fields.time.setCustomValidity(
      tr("Vælg et fremtidigt tidspunkt.", "Choose a future time."),
    );
  if (f.from.trim().toLowerCase() === f.to.trim().toLowerCase())
    fields.to.setCustomValidity(
      tr("Vælg en anden destination.", "Choose a different destination."),
    );
  if (!form.reportValidity()) return;
  one("#summary p").textContent = [
    f.guest.trim(),
    f.from + " → " + f.to,
    f.date + " · " + f.time + " CPH",
    f.service +
      (!one("#flight").hidden && f.flightCode ? " · " + f.flightCode : ""),
    "Mercedes-Benz " + f.car + " · " + f.count + " " + tr("pers.", "guests"),
    one("#fare").textContent,
  ]
    .filter(Boolean)
    .join("\n");
  form.hidden = true;
  summary.hidden = false;
  dialog.scrollTop = 0;
  one("#edit").focus();
};

one(".airport").onclick = () => {
  fields.service.selectedIndex = 0;
  fields.from.value = "CPH Airport";
  if (fields.to.value === "CPH Airport") fields.to.value = "";
  book();
};
document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest(".header")) closeNav();
});
dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    dialog.close();
});

const serviceReveal = new IntersectionObserver((entries, observer) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.remove("await-reveal");
    entry.target.classList.add(entry.target.matches("img") ? "unfold" : "slide-in");
    observer.unobserve(entry.target);
  }
}, { threshold: 0.12 });
document.querySelectorAll("#tjenester .service-photo img, #tjenester > div:not(.service-photo)").forEach(
  element => {
    element.classList.add("await-reveal");
    serviceReveal.observe(element);
  },
);

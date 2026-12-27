(() => {
  const routes = [
    "M601,927 586,926 553,928 552,925 553,922 551,919 549,905 541,905 542,892 544,883 542,879 546,859 544,855 535,846 535,844 540,841 542,838",
    "M514,851 515,850 518,854 522,850 532,859 545,863 542,879 544,883 542,892 541,905 549,905 552,921 551,925 553,929 591,926 614,921 623,923 685,967 721,996 744,1010 761,1018 787,1028 811,1036 837,1041 849,1042 865,1042 874,1043 881,1047 888,1052 897,1063 899,1065 900,1066 901,1067 902,1068 903,1068 903,1070 902,1070 901,1069 901,1068 902,1068 902,1067 902,1067 903,1064 906,1056 919,1041 928,1037 937,1038 939,1029 946,1017 950,1004 946,979 942,970 946,968 945,965 950,963 951,963",
    "M601,927 586,926 553,928 552,925 553,922 551,919 549,905 541,905 542,892 544,883 542,879 545,863 532,859 518,846 514,848 515,850 514,851",
    "M951,963 952,963 952,962 953,961 967,960 968,960 968,964 972,966 976,966 994,952 1024,934 1069,895 1108,866 1142,833 1150,827 1143,821 1136,819 1133,811 1134,809 1127,802 1127,798 1136,797 1137,794",
    "M1137,794 1136,796 1135,797 1131,795 1115,778 1114,776 1112,776 1107,774 1078,759 1064,757 1049,759 1042,762 1040,762 1033,751 1025,744 975,721 953,708 947,702 938,686 925,671 922,666 919,660 911,626 889,595 875,562 870,555 854,541 833,516 830,504 827,477 820,461 812,437 802,421 775,390 771,384 766,370 757,356 751,341 740,318 732,293 730,281 730,258 730,251 733,244 732,241 728,237 724,236 709,237 696,240 689,238 686,235 678,225 669,215 664,205 657,206 653,205 644,188 645,190",
    "M514,851 515,850 514,849 518,846 514,839 510,837 516,826 522,819 512,809 513,791 505,762 472,705 474,670 484,625 483,612 477,591 475,574 472,566 451,533 445,521 438,513 434,507 433,501 432,490 429,477 422,435 422,424 429,391 428,361 431,346 438,333 454,313 459,305 463,295 467,279 471,270 476,264 486,255 493,248 526,227 556,213 560,212 561,211 560,212",
  ];
  const config = {
    speed: 1,
    intensity: 0.92,
    color: "#c7c7c7",
    bridge: "#e3e3e3",
    hubs: [
      ["København", 520, 839, -23, -10],
      ["CPH", 601, 927, -22, 42],
      ["Malmö", 950, 964, 24, 7],
      ["Lund", 1140, 794, -18, -22],
      ["Helsingborg", 644, 190, 25, 9],
    ],
  };
  const host = document.querySelector(".coverage"),
    svg = host.querySelector("svg");
  const mobile = matchMedia("(max-width:950px)");
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  function add(tag, attrs, parent = svg) {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [name, value] of Object.entries(attrs))
      node.setAttribute(name, value);
    parent.append(node);
    return node;
  }
  const defs = add("defs", {});
  const glow = add("radialGradient", { id: "silver" }, defs);
  add("stop", { offset: "0%", "stop-color": "#e9e9e9" }, glow);
  add(
    "stop",
    { offset: "100%", "stop-color": "#a3a3a3", "stop-opacity": 0 },
    glow,
  );
  const trails = routes.map((d, i) => {
    const color = i === 1 ? config.bridge : config.color;
    const group = add("g", {
      fill: "none",
      stroke: color,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    });
    const base = add(
      "path",
      { d, opacity: i === 1 ? 0.7 : 0.35, "stroke-width": i === 1 ? 3 : 2 },
      group,
    );
    const length = base.getTotalLength();
    const tail = [0.1, 0.22, 0.46, 0.88].map((opacity, k) =>
      add(
        "path",
        {
          d,
          opacity,
          "stroke-width": 4 - k * 0.5,
          "stroke-dasharray":
            Math.min(length * 0.21, 80) * [1, 0.74, 0.43, 0.18][k] + " 5000",
        },
        group,
      ),
    );
    const head = add("g", { stroke: "none" }, group);
    add("circle", { r: i === 1 ? 25 : 16, fill: "url(#silver)" }, head);
    add("circle", { r: i === 1 ? 4 : 3, fill: "white" }, head);
    return { group, base, length, tail, head };
  });
  const pulses = config.hubs.map(([name, x, y, dx, dy]) => {
    const g = add("g", { transform: "translate(" + x + " " + y + ")" });
    add("circle", { r: 30, fill: "url(#silver)", opacity: 0.4 }, g);
    const ring = add(
      "circle",
      { r: 16, stroke: config.color, "stroke-width": 1.8, fill: "none" },
      g,
    );
    add("circle", { r: 5, fill: "#f7f7f7" }, g);
    add(
      "text",
      { x: dx, y: dy, "text-anchor": dx < 0 ? "end" : "start" },
      g,
    ).textContent = name;
    return ring;
  });
  add("text", {
    x: 752,
    y: 1062,
    transform: "rotate(16 752 1062)",
    class: "bridge",
    "text-anchor": "middle",
  }).textContent = "ØRESUNDSBROEN";
  let selected = -1,
    visible = false,
    raf = 0,
    clock = 0,
    previous = 0;
  // One crossing per visit. Ease back to the full network for fare selection.
  const overview = () => mobile.matches ? [160, 60, 1130, 1250] : [100, 40, 1300, 1200];
  const ease = (n) => {
    const t = Math.max(0, Math.min(1, n));
    return t * t * (3 - 2 * t);
  };
  let tour = 0;
  let cancelled = false;
  let zoom = 0;
  let crossing = 0;
  const bridge = trails[1];
  function camera(dt) {
    tour += dt;
    if (!cancelled) {
      crossing = ease((tour - 0.6) / 6);
      zoom = ease(tour / 1.7) * (1 - ease((tour - 6.5) / 1.8));
    } else zoom = Math.max(0, zoom - dt * 2);
    const [x, y, w, h] = overview();
    // Look ahead along the bridge, smoothing out bends at the interchanges.
    const point = bridge.base.getPointAtLength(bridge.length * crossing);
    const cx = (x + w / 2) * (1 - zoom) +
      (point.x * 0.32 + (545 + 370 * crossing) * 0.68) * zoom;
    const cy = (y + h / 2) * (1 - zoom) + (point.y * 0.45 + 925 * 0.55) * zoom;
    const scale = 1 + zoom * (mobile.matches ? 0.88 : 1.15);
    svg.setAttribute("viewBox", [cx - w / scale / 2, cy - h / scale / 2,
      w / scale, h / scale].join(" "));
  }
  function draw(time) {
    trails.forEach(({ group, base, length, tail, head }, i) => {
      const t = i === 1 && zoom > 0 ? crossing :
        (time / [11, 17, 13, 16, 23, 21][i] +
          [0.36, 0.42, 0.8, 0.24, 0.63, 0.53][i]) %
        1;
      const distance = t * length;
      const pos = base.getPointAtLength(distance);
      const opacity =
        selected < 0 ? config.intensity * (i === 1 ? 1 : 1 - zoom * 0.86) : selected === i ? 1 : 0.14;
      group.setAttribute("opacity", opacity);
      base.setAttribute("stroke-width", i === selected ? 5 : i === 1 ? 3 : 2);
      const fade = Math.min(1, t * 12, (1 - t) * 12) * (i === 1 ? 1 : 0.84);
      head.setAttribute("opacity", i === 1 ? Math.max(fade, zoom) : fade);
      head.setAttribute("transform", "translate(" + pos.x + " " + pos.y + ")");
      tail.forEach((path, k) => {
        path.setAttribute(
          "stroke-dashoffset",
          parseFloat(path.getAttribute("stroke-dasharray")) - distance,
        );
        path.style.opacity = fade * [0.1, 0.22, 0.46, 0.88][k];
      });
    });
    pulses.forEach((ring, i) => {
      const phase = (time / (3.8 + 0.41 * i) + i * 0.37) % 1;
      ring.setAttribute("r", 8 + phase * 29);
      ring.setAttribute("opacity", 0.68 * (1 - phase) ** 2);
    });
  }
  function loop(now) {
    const dt = previous ? Math.min(now - previous, 64) / 1000 : 0;
    previous = now;
    clock += dt * config.speed;
    if (zoom || (!cancelled && tour < 8.3)) camera(dt);
    draw(clock);
    raf = requestAnimationFrame(loop);
  }
  function update() {
    cancelAnimationFrame(raf);
    previous = 0;
    if (quiet.matches) {
      zoom = 0;
      cancelled = true;
    }
    if (!zoom) svg.setAttribute("viewBox", overview().join(" "));
    draw(clock);
    if (visible && !quiet.matches && !document.hidden)
      raf = requestAnimationFrame(loop);
  }
  const observer = new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
    if (!entry.isIntersecting) {
      tour = zoom = 0;
      cancelled = false;
    }
    update();
  }, { threshold: [0, 0.35] });
  observer.observe(host);
  const list = document.querySelector("#trips");
  function highlight(e) {
    const button = e.target.closest("button");
    const index = button ? [...list.children].indexOf(button) : -1;
    if (button && visible) cancelled = true;
    if (index === selected) return;
    selected = index;
    for (const {base} of trails) base.getAnimations().forEach(a => a.cancel());
    if (selected >= 0 && !quiet.matches) {
      const {base, length} = trails[selected];
      base.animate({strokeDasharray:[length+"px",length+"px"],strokeDashoffset:[length+"px","0px"]},
                   {duration:850,easing:"ease-in-out"});
    }
    draw(clock);
  }
  list.addEventListener("pointerover", highlight);
  list.addEventListener("focusin", highlight);
  for (const event of ["pointerleave", "focusout"])
    list.addEventListener(event, () => {
      selected = -1;
      draw(clock);
    });
  for (const query of [mobile, quiet]) query.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  window.addEventListener("pagehide", () => {
    observer.disconnect();
    cancelAnimationFrame(raf);
  });
  window.addEventListener("pageshow", () => observer.observe(host));
  update();
})();

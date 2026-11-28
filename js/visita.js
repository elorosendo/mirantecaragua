/* Visita 360° em página própria (360.html).
   Abre direto em tela cheia; o ambiente fica no endereço (#suite, #garagem…),
   então dá para mandar o link de um cômodo específico. */
(() => {
  "use strict";
  const S = window.SITE;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tours = (S.tours || []).filter((t) => t.src);
  const nav = $(".js-tour-nav"), tframe = $(".tourbox__frame");
  const tplan = $(".js-tplan"), tplanStage = $(".js-tplan-stage");
  let curTourId = null;
  const chips = [];

  function centerIn(strip, el) {
    const left = el.offsetLeft - strip.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2;
    strip.scrollTo({ left: Math.max(0, left), behavior: reduce ? "auto" : "smooth" });
  }
  // faixas com rolagem lateral: também respondem à rodinha do mouse e a arrastar
  function scrollable(strip) {
    strip.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const max = strip.scrollWidth - strip.clientWidth;
      if (max <= 0) return;
      const next = Math.min(max, Math.max(0, strip.scrollLeft + e.deltaY));
      if (next === strip.scrollLeft) return;
      e.preventDefault();
      strip.scrollLeft = next;
    }, { passive: false });
    let down = false, sx = 0, sl = 0, moved = false;
    strip.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft;
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 5) moved = true;
      if (moved) strip.scrollLeft = sl - dx;
    });
    window.addEventListener("pointerup", () => { down = false; });
    strip.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }
  const SVGNS = "http://www.w3.org/2000/svg";
  const el = (n, attrs, parent) => {
    const e = document.createElementNS(SVGNS, n);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  };
  function drawPlan() {
    const rooms = S.planRooms || [];
    const LOT = [6, 31.1], LX = 6.7, FS = 0.62, PAD = 0.4;
    // etiquetas clicáveis à direita, na altura do cômodo (afastadas se ficarem coladas)
    const tags = rooms.filter((r) => r.tour && tours.some((t) => t.id === r.tour))
      .map((r) => ({ r, cy: LOT[1] - (r.r[1] + r.r[3]) / 2 }))
      .sort((p, q) => p.cy - q.cy);
    for (let i = 1; i < tags.length; i++) tags[i].ty = Math.max(tags[i].cy, (tags[i - 1].ty ?? tags[i - 1].cy) + 1.35);
    tags.forEach((t) => { if (t.ty == null) t.ty = t.cy; });
    const W = LX + 7.6, H = LOT[1] + 0.2;
    const svg = el("svg", { viewBox: `-0.3 -0.1 ${W + 0.3} ${H + 0.2}`, class: "tplan__svg", role: "group", "aria-label": "Planta simplificada da casa" });
    // terreno
    el("rect", { x: 0, y: 0, width: LOT[0], height: LOT[1], class: "tp-lot" }, svg);
    // cômodos
    rooms.forEach((r) => {
      const [x0, y0, x1, y1] = r.r, y = LOT[1] - y1, h = y1 - y0;
      const here = r.tour && r.tour === curTourId;
      el("rect", { x: x0, y, width: x1 - x0, height: h, class: "tp-room" + (r.open ? " is-open" : "") + (r.tour ? " has-tour" : "") + (here ? " is-here" : "") }, svg);
      const cx = (x0 + x1) / 2, cy = y + h / 2;
      if (r.vertical) {
        const t = el("text", { x: cx, y: cy, class: "tp-name tp-name--v", transform: `rotate(-90 ${cx} ${cy})` }, svg);
        t.textContent = r.label;
      } else if (!r.tour) {
        const t = el("text", { x: cx, y: cy, class: "tp-name" }, svg);
        t.textContent = r.label;
      } else {
        el("circle", { cx, cy, r: 0.22, class: "tp-dot" + (here ? " is-here" : "") }, svg);
      }
    });
    // contorno da casa
    el("rect", { x: 0.1, y: LOT[1] - 26.6, width: 3.85, height: 21.2, class: "tp-house" }, svg);
    // etiquetas
    tags.forEach(({ r, cy, ty }) => {
      const t = tours.find((x) => x.id === r.tour), here = r.tour === curTourId;
      const cx = (r.r[0] + r.r[2]) / 2;
      el("path", { d: `M${cx} ${cy} L${LX - 0.25} ${cy} L${LX} ${ty}`, class: "tp-lead" + (here ? " is-here" : "") }, svg);
      const g = el("g", { class: "tp-tag" + (here ? " is-here" : ""), tabindex: 0, role: "button", "aria-label": here ? `${r.label} (você está aqui)` : `Abrir a visita 360° de ${r.label}` }, svg);
      const pill = el("rect", { x: LX, y: ty - 0.55, height: 1.1, rx: 0.55, class: "tp-pill" }, g);
      const txt = el("text", { x: LX + PAD, y: ty, class: "tp-label" }, g);
      txt.textContent = here ? `${r.label} · você está aqui` : r.label;
      g.dataset.w = (here ? r.label.length + 17 : r.label.length);
      const go = () => { closePlan(); if (t.id !== curTourId) openTour(t); };
      g.addEventListener("click", go);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      g._pill = pill; g._txt = txt;
    });
    tplanStage.replaceChildren(svg);
    // largura das etiquetas pelo texto real
    $$(".tp-tag", svg).forEach((g) => {
      let w;
      try { w = g._txt.getComputedTextLength(); } catch (e) { w = 0; }
      if (!w) w = g.dataset.w * FS * 0.55;
      g._pill.setAttribute("width", w + PAD * 2);
    });
  }
  function openPlan() {
    tplan.hidden = false;
    drawPlan();
    $(".js-tplan-close").focus({ preventScroll: true });
  }
  function closePlan() { tplan.hidden = true; }
  $(".js-tplan-close").addEventListener("click", closePlan);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !tplan.hidden) closePlan(); });

  function openTour(t, fromHash) {
    curTourId = t.id;
    closePlan();
    tframe.title = `Visita 360° · ${t.room}`;
    tframe.src = t.src;
    document.title = `${t.room} · Visita 360° · ${S.brand.name}`;
    if (!fromHash && location.hash !== "#" + t.id) history.replaceState(null, "", "#" + t.id);
    chips.forEach((c, i) => {
      if (tours[i] === t) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current");
    });
    const cur = chips.find((c) => c.hasAttribute("aria-current"));
    if (cur) requestAnimationFrame(() => centerIn(nav, cur));
    tframe.addEventListener("load", () => {
      try {
        const d = tframe.contentDocument, st = d.createElement("style");
        st.textContent = "#rooms{display:none!important}";
        d.head.append(st);
        tframe.contentWindow.focus();
      } catch (e) { /* outro domínio */ }
    }, { once: true });
  }

  tours.forEach((t) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "tnav";
    const sp = document.createElement("span"); sp.textContent = t.room; b.append(sp);
    b.addEventListener("click", () => openTour(t));
    nav.append(b); chips.push(b);
  });
  scrollable(nav);

  window.addEventListener("message", (e) => {
    const d = e.data;
    if (!d || e.source !== tframe.contentWindow) return;
    if (d.type === "mirante-plan") return openPlan();
    if (d.type !== "mirante-tour") return;
    const t = tours.find((x) => x.id === d.id);
    if (t) openTour(t);
  });

  const fromHash = () => tours.find((t) => "#" + t.id === location.hash);
  window.addEventListener("hashchange", () => { const t = fromHash(); if (t && t.id !== curTourId) openTour(t, true); });
  openTour(fromHash() || tours[0], true);
})();

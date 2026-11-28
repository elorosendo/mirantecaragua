/* ==========================================================================
   ESTÂNCIA MIRANTE — interações
   Sem dependências. Tudo dirigido por window.SITE (js/config.js).
   ========================================================================== */
(() => {
  "use strict";
  const S = window.SITE;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  const avail = new Set();

  /* ---------- utilidades ---------- */
  const srcset = (b) => `${b}-800.webp 800w, ${b}-1600.webp 1600w`;
  const probe = (src) => new Promise((ok) => {
    if (!src) return ok(false);
    const i = new Image();
    i.onload = () => ok(true);
    i.onerror = () => ok(false);
    i.src = src;
  });
  const img = (key, { sizes = "100vw", eager = false } = {}) => {
    const d = S.images[key];
    const el = new Image();
    el.src = `${d.base}-1600.webp`;
    el.srcset = srcset(d.base);
    el.sizes = sizes;
    el.alt = d.alt;
    el.decoding = "async";
    if (!eager) el.loading = "lazy";
    return el;
  };
  const waLink = (msgKey) => {
    const n = (S.contact.whatsapp || "").replace(/\D/g, "");
    if (!n) return "";
    const msg = S.contact[msgKey] || S.contact.message || "";
    return `https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
  };
  const pad = (n) => String(n).padStart(2, "0");

  /* ---------- 1. descobrir quais imagens existem ---------- */
  const probes = Object.entries(S.images).map(([k, d]) =>
    probe(`${d.base}-800.webp`).then((ok) => ok && avail.add(k))
  );

  Promise.all(probes).then(() => {
    renderHero();
    renderFigures();
    renderGallery();
    renderTours();
    renderFactThumbs();
    renderFilm();
    renderPlans();
    const ps = $(".js-plan-simple");
    if (ps) {
      drawPlan(ps, true);
      const pc = $(".js-plan-cotada"), P = (S.plans || []).filter((x) => x.src);
      if (pc && P.length) pc.addEventListener("click", () => openLB(P.map((x) => ({ src: x.zoom || x.src, alt: x.alt, cap: `Planta ${x.label.toLowerCase()}`, sub: "Role para percorrer · toque para aproximar" })), 0, true));
    }
    renderPlace();
    renderContact();
    initReveals();
    initScrub();
    initCount();
    initClip();
    onScroll();
  });

  /* ---------- hero: slideshow ---------- */
  let heroSlides = [], heroImgs = [], heroDots = [], heroIdx = 0, heroTimer = null, heroVisible = true;
  function renderHero() {
    const box = $(".js-hero-slides"), dots = $(".js-hero-dots");
    heroSlides = (S.heroSlides || []).filter((x) => avail.has(x.key));
    if (!heroSlides.length) { dots.hidden = true; return finishLoad(); }
    heroSlides.forEach((x, i) => {
      const d = S.images[x.key];
      const el = new Image();
      el.className = "hero__img";
      el.alt = d.alt; el.decoding = "async"; el.sizes = "100vw";
      if (x.pos) el.style.objectPosition = x.pos;
      if (i === 0) { el.fetchPriority = "high"; el.srcset = srcset(d.base); el.src = `${d.base}-1600.webp`; el.classList.add("on"); }
      else { el.dataset.srcset = srcset(d.base); el.dataset.src = `${d.base}-1600.webp`; el.setAttribute("aria-hidden", "true"); }
      box.append(el); heroImgs.push(el);
    });
    if (heroSlides.length > 1) {
      heroSlides.forEach((x, i) => {
        const b = document.createElement("button");
        b.className = "hero__dot";
        b.setAttribute("aria-label", `Mostrar: ${x.label || S.images[x.key].alt}`);
        b.innerHTML = "<i></i>";
        b.addEventListener("click", () => heroGo(i));
        dots.append(b); heroDots.push(b);
      });
    } else dots.hidden = true;
    setHeroLabel(0);
    const first = heroImgs[0];
    (first.decode ? first.decode().catch(() => {}) : Promise.resolve()).then(() => {
      finishLoad();
      // as outras imagens entram depois da primeira, sem disputar banda
      heroImgs.slice(1).forEach((el) => { el.srcset = el.dataset.srcset; el.src = el.dataset.src; });
      heroGo(0);
    });
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; heroSchedule(); }, { threshold: 0.1 }).observe($(".hero"));
    document.addEventListener("visibilitychange", heroSchedule);
  }
  function setHeroLabel(i) {
    const l = heroSlides[i] && heroSlides[i].label;
    $(".js-hero-label").textContent = l ? `${l} · ` : "";
  }
  function heroGo(i) {
    heroIdx = i;
    heroImgs.forEach((el, j) => {
      el.classList.toggle("on", j === i);
      if (j === i) el.removeAttribute("aria-hidden"); else el.setAttribute("aria-hidden", "true");
    });
    heroDots.forEach((d, j) => {
      d.classList.remove("run");
      d.classList.toggle("done", j < i);
      if (j === i) { d.setAttribute("aria-current", "true"); void d.offsetWidth; d.classList.add("run"); }
      else d.removeAttribute("aria-current");
    });
    setHeroLabel(i);
    heroSchedule();
  }
  function heroSchedule() {
    clearTimeout(heroTimer); heroTimer = null;
    const paused = reduce || heroSlides.length < 2 || !heroVisible || document.hidden;
    root.classList.toggle("hero-paused", paused);
    if (paused) return;
    heroTimer = setTimeout(() => heroGo((heroIdx + 1) % heroSlides.length), S.heroInterval || 6000);
  }
  root.style.setProperty("--hero-int", `${(S.heroInterval || 6000) / 1000}s`);

  /* ---------- loader ---------- */
  const t0 = performance.now();
  let loaded = false;
  function finishLoad() {
    if (loaded) return;
    loaded = true;
    const wait = reduce ? 0 : Math.max(0, 1100 - (performance.now() - t0));
    setTimeout(() => {
      root.classList.add("is-loaded");
      $$(".hero .ln").forEach((l) => l.classList.add("is-in"));
    }, wait);
  }
  setTimeout(finishLoad, 3000); // garantia

  /* ---------- figuras com data-img ---------- */
  function renderFigures() {
    $$("[data-requires]").forEach((el) => { if (!avail.has(el.dataset.requires)) el.remove(); });
    $$(".js-img[data-img]").forEach((fig) => {
      const k = fig.dataset.img;
      if (!avail.has(k)) return fig.remove();
      const wide = fig.classList.contains("casa__feature") || fig.closest(".chapter--bleed");  // tela cheia ou quase
      fig.prepend(img(k, { sizes: wide ? "100vw" : "(min-width:900px) 60vw, 90vw" }));
    });
    $$(".js-img-el[data-img]").forEach((el) => {
      const k = el.dataset.img;
      if (!avail.has(k)) return;
      const d = S.images[k];
      el.sizes = "100vw"; el.srcset = srcset(d.base); el.src = `${d.base}-1600.webp`; el.alt = d.alt;
    });
  }

  /* ---------- galeria em grade ---------- */
  let galleryItems = [];
  const roomOf = (k) => (S.gallery.find((g) => g.key === k) || {}).room || "";
  const toSlide = (g) => {
    const d = S.images[g.key];
    return { src: `${d.base}-1600.webp`, alt: d.alt, cap: g.room || roomOf(g.key), sub: "Imagem ilustrativa" };
  };
  function renderGallery() {
    const grid = $(".js-gallery");
    galleryItems = S.gallery.filter((g) => avail.has(g.key));
    galleryItems.forEach((g, i) => {
      const li = document.createElement("li");
      li.className = "g-item";
      const b = document.createElement("button");
      b.className = "g-btn";
      b.setAttribute("aria-label", `Ampliar: ${g.room}`);
      b.append(img(g.key, { sizes: "(min-width:900px) 50vw, 100vw" }));
      b.insertAdjacentHTML("beforeend", `<span class="g-cap"><span class="g-room"></span><span class="g-note"></span></span><span class="g-idx">${pad(i + 1)}</span>`);
      $(".g-room", b).textContent = g.room;
      $(".g-note", b).textContent = g.note;
      b.addEventListener("click", () => openLB(galleryItems.map(toSlide), i));
      li.append(b);
      grid.append(li);
    });
    $(".js-g-total").textContent = pad(galleryItems.length);
    $(".js-photo-count").textContent = `(${galleryItems.length})`;
    $(".js-g-all").addEventListener("click", () => openLB(galleryItems.map(toSlide), 0));
  }

  /* ---------- miniaturas nos números da casa ----------
     data-photos="a,b|c": lista de fotos; "b|c" usa a primeira disponível.
     O círculo mostra a primeira foto; o toque abre todas em tela cheia. */
  function renderFactThumbs() {
    $$(".fact[data-photos]").forEach((li) => {
      const keys = li.dataset.photos.split(",")
        .map((alt) => alt.split("|").map((k) => k.trim()).find((k) => avail.has(k)))
        .filter(Boolean);
      if (!keys.length) return;
      li.classList.add("has-thumb");
      const b = document.createElement("button");
      b.className = "thumb";
      b.setAttribute("aria-label", `Ver ${keys.length === 1 ? "a foto" : `as ${keys.length} fotos`}: ${li.dataset.label}`);
      const i = new Image();
      i.src = `${S.images[keys[0]].base}-800.webp`; i.alt = ""; i.loading = "lazy"; i.decoding = "async";
      b.append(i);
      b.addEventListener("click", () => openLB(keys.map((k) => toSlide({ key: k, room: roomOf(k) || li.dataset.label })), 0));
      // no item grande (3 quartos), o círculo se alinha ao texto "quartos / sendo 1 suíte", não ao número
      (li.classList.contains("fact--xl") ? $(".fact__l", li) : li).append(b);
    });
  }

  /* ---------- visitas 360 ----------
     A primeira visita fica em destaque; todas aparecem como botões logo
     abaixo e numa barra no topo da tela cheia, para trocar de ambiente
     sem fechar a visita. */
  let tours = [], tourChips = [];
  const tourChip = (t, cls) => {
    const b = document.createElement("button");
    b.className = cls;
    b.type = "button";
    if (t.poster && cls !== "tnav") { // na barra da tela cheia, só o nome
      const i = new Image();
      i.src = `${t.poster}-800.webp`; i.alt = ""; i.loading = "lazy"; i.decoding = "async";
      b.append(i);
    }
    const sp = document.createElement("span");
    sp.textContent = t.room;
    b.append(sp);
    b.addEventListener("click", () => openTour(t));
    return b;
  };
  function renderTours() {
    const sec = $("#visita-360");
    tours = (S.tours || []).filter((t) => t.src);
    if (!tours.length) {
      sec.remove();
      $$('a[href="#visita-360"]').forEach((a) => a.remove());
      return;
    }
    const t = tours[0];
    const card = document.createElement("button");
    card.className = "tour-card";
    card.setAttribute("aria-label", `Entrar na visita 360° de ${t.room}`);
    if (t.poster) {
      const i = new Image();
      i.srcset = srcset(t.poster); i.sizes = "100vw"; i.src = `${t.poster}-1600.webp`;
      i.alt = t.alt || ""; i.loading = "lazy"; i.decoding = "async";
      card.append(i);
    }
    card.insertAdjacentHTML("beforeend", `
      <span class="tour-badge" aria-hidden="true">
        <svg class="ring" viewBox="0 0 200 200"><defs><path id="ringp" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"/></defs>
          <text font-family="Manrope, sans-serif" font-size="13" font-weight="600" letter-spacing="3.1" fill="currentColor"><textPath href="#ringp">ENTRAR · VISITA 360° · ARRASTE PARA OLHAR ·</textPath></text></svg>
        <span class="core"><svg viewBox="0 0 24 24"><path d="M3 12a9 4 0 1 0 18 0a9 4 0 1 0-18 0" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3v18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2.5"/></svg></span>
      </span>
      <span class="tour-card__cap"><span class="tour-card__room"></span><span class="tour-card__note"></span></span>`);
    $(".tour-card__room", card).textContent = t.room;
    $(".tour-card__note", card).textContent = t.note || "Demonstração ilustrativa";
    card.addEventListener("click", () => openTour(t));
    $(".js-tour-stage").append(card);

    // botões de ambiente na seção e na barra da tela cheia
    const nav = $(".js-tour-nav");
    if (tours.length > 1) {
      const list = $(".js-tour-chips");
      tours.forEach((x) => {
        const li = document.createElement("li");
        const b = tourChip(x, "tchip");
        b.setAttribute("aria-label", `Entrar na visita 360° de ${x.room}`);
        li.append(b);
        list.append(li);
        const n = tourChip(x, "tnav");
        nav.append(n);
        tourChips.push(n);
      });
      $(".js-tour-rooms").hidden = false;

      const strip = $(".js-tour-chips");
      scrollable(strip);
      scrollable(nav);
    } else {
      nav.hidden = true;
    }

    $$(".js-open-tour").forEach((btn) => {
      const x = tours.find((t) => t.id === btn.dataset.tour);
      if (!x) return;
      btn.hidden = false;
      btn.addEventListener("click", () => openTour(x));
    });
  }
  const tourbox = $(".tourbox"), tframe = $(".tourbox__frame");
  // centraliza um botão dentro da sua faixa, sem mexer na rolagem da página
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
  function openTour(t) {
    curTourId = t.id;
    closePlan();
    tframe.title = `Visita 360° · ${t.room}`;
    tframe.src = t.src;
    tourChips.forEach((c, i) => {
      const on = tours[i] === t;
      if (on) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current");
    });
    if (!tourbox.open) {
      tourbox.showModal();
      document.body.classList.add("is-locked");
      onScroll();
    }
    const cur = tourChips.find((c) => c.hasAttribute("aria-current"));
    if (cur) requestAnimationFrame(() => centerIn($(".js-tour-nav"), cur));
    tframe.addEventListener("load", () => {
      try {
        const w = tframe.contentWindow, d = w.document;
        // a navegação entre ambientes é feita pela barra do site; esconde o seletor interno de um item só
        const st = d.createElement("style");
        st.textContent = "#rooms{display:none!important}";
        d.head.append(st);
        w.focus();
        // Esc: fecha primeiro o painel aberto dentro da visita, depois a visita
        w.addEventListener("keydown", (e) => {
          if (e.key === "Escape" && !d.querySelector("#ref.on, #photo.on")) tourbox.close();
        }, true);
      } catch (e) { /* visita hospedada em outro domínio */ }
    }, { once: true });
  }
  /* planta simplificada com cômodos clicáveis, aberta pelo botão "Ver planta" da visita */
  const tplan = $(".js-tplan"), tplanStage = $(".js-tplan-stage");
  const SVGNS = "http://www.w3.org/2000/svg";
  let curTourId = null;
  const el = (n, attrs, parent) => {
    const e = document.createElementNS(SVGNS, n);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  };
  function drawPlan(stage = tplanStage, inPage = false) {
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
      const here = !inPage && r.tour && r.tour === curTourId;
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
      const t = tours.find((x) => x.id === r.tour), here = !inPage && r.tour === curTourId;
      const cx = (r.r[0] + r.r[2]) / 2;
      el("path", { d: `M${cx} ${cy} L${LX - 0.25} ${cy} L${LX} ${ty}`, class: "tp-lead" + (here ? " is-here" : "") }, svg);
      const g = el("g", { class: "tp-tag" + (here ? " is-here" : ""), tabindex: 0, role: "button", "aria-label": here ? `${r.label} (você está aqui)` : `Abrir a visita 360° de ${r.label}` }, svg);
      const pill = el("rect", { x: LX, y: ty - 0.55, height: 1.1, rx: 0.55, class: "tp-pill" }, g);
      const txt = el("text", { x: LX + PAD, y: ty, class: "tp-label" }, g);
      txt.textContent = here ? `${r.label} · você está aqui` : r.label;
      g.dataset.w = (here ? r.label.length + 17 : r.label.length);
      const go = () => { closePlan(); if (inPage || t.id !== curTourId) openTour(t); };
      g.addEventListener("click", go);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      g._pill = pill; g._txt = txt;
    });
    stage.replaceChildren(svg);
    // largura das etiquetas pelo texto real
    $$(".tp-tag", svg).forEach((g) => {
      let w;
      try { w = g._txt.getComputedTextLength(); } catch (e) { w = 0; }
      if (!w) w = g.dataset.w * FS * 0.55;
      g._pill.setAttribute("width", w + PAD * 2);
    });
  }
  function openPlan() {
    if (!tplan) return;
    tplan.hidden = false;
    drawPlan();
    $(".js-tplan-close").focus({ preventScroll: true });
  }
  function closePlan() { if (tplan) tplan.hidden = true; }
  if (tplan) $(".js-tplan-close").addEventListener("click", closePlan);
  tourbox.addEventListener("cancel", (e) => { if (tplan && !tplan.hidden) { e.preventDefault(); closePlan(); } });

  // mensagens de dentro da visita: trocar de ambiente (setas) ou abrir a planta
  window.addEventListener("message", (e) => {
    const d = e.data;
    if (!d || e.source !== tframe.contentWindow) return;
    if (d.type === "mirante-plan") return openPlan();
    if (d.type !== "mirante-tour") return;
    const t = tours.find((x) => x.id === d.id);
    if (t) openTour(t);
  });
  $(".tourbox__close").addEventListener("click", () => tourbox.close());
  tourbox.addEventListener("close", () => {
    closePlan();
    tframe.src = "about:blank"; // libera a GPU no celular
    document.body.classList.remove("is-locked");
    onScroll();
  });

  /* ---------- filme em tela cheia ---------- */
  const filmbox = $(".filmbox"), fvideo = $(".filmbox__video");
  function openFilm(posterKey) {
    if (!fvideo.src) {
      fvideo.src = S.film.src;
      if (posterKey) fvideo.poster = `${S.images[posterKey].base}-1600.webp`;
    }
    filmbox.showModal();
    document.body.classList.add("is-locked");
    onScroll();
    fvideo.play().catch(() => {});
    // tela cheia nativa onde o navegador permite; no iPhone o próprio diálogo já ocupa a tela
    const fs = filmbox.requestFullscreen || filmbox.webkitRequestFullscreen;
    if (fs) { try { const r = fs.call(filmbox); if (r && r.catch) r.catch(() => {}); } catch (e) { /* sem permissão */ } }
    fvideo.focus({ preventScroll: true });
  }
  function closeFilm() { if (filmbox.open) filmbox.close(); }
  $(".filmbox__close").addEventListener("click", closeFilm);
  filmbox.addEventListener("close", () => {
    fvideo.pause();
    const fe = document.fullscreenElement || document.webkitFullscreenElement;
    if (fe) (document.exitFullscreen || document.webkitExitFullscreen).call(document).catch?.(() => {});
    document.body.classList.remove("is-locked");
    onScroll();
  });
  // saiu da tela cheia nativa (Esc, gesto): fecha o player junto
  ["fullscreenchange", "webkitfullscreenchange"].forEach((ev) => document.addEventListener(ev, () => {
    if (!(document.fullscreenElement || document.webkitFullscreenElement) && filmbox.open && filmbox.dataset.fs) closeFilm();
    filmbox.dataset.fs = (document.fullscreenElement || document.webkitFullscreenElement) ? "1" : "";
  }));
  fvideo.addEventListener("ended", closeFilm);

  /* ---------- filme ---------- */
  function renderFilm() {
    const box = $(".js-film");
    const meta = $(".js-film-meta");
    const posterKey = avail.has(S.film.poster) ? S.film.poster : (heroSlides[0] || {}).key;

    if (S.film.src) {
      if (S.film.portrait) box.classList.add("film__frame--portrait");
      const p = document.createElement("button");
      p.className = "film__poster";
      p.setAttribute("aria-label", "Reproduzir o filme da residência");
      if (posterKey) p.append(img(posterKey, { sizes: S.film.portrait ? "(min-width:900px) 50vh, 100vw" : "100vw" }));
      p.insertAdjacentHTML("beforeend", `<span class="film__play"><svg aria-hidden="true"><use href="#play"/></svg></span>`);
      p.addEventListener("click", () => openFilm(posterKey));
      // o botão "Assista ao filme" do topo também abre o player em tela cheia
      $$(".js-open-film").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openFilm(posterKey); }));
      box.append(p);
      meta.textContent = `Filme da residência · ${S.film.duration} · som e reprodução iniciados por você.`;
      return;
    }

    // sem filme aprovado: sequência cinematográfica com as imagens disponíveis
    const keys = S.gallery.map((g) => g.key).filter((k) => avail.has(k));
    if (!keys.length) return box.remove();
    const reel = document.createElement("div");
    reel.className = "reel";
    const bar = document.createElement("div");
    bar.className = "reel__bar";
    keys.forEach((k) => {
      const i = img(k, { sizes: "100vw" });
      i.alt = "";
      reel.append(i);
      bar.append(document.createElement("i"));
    });
    reel.insertAdjacentHTML("beforeend", `<span class="reel__label">Filme da residência · em breve</span>`);
    reel.append(bar);
    reel.setAttribute("role", "img");
    reel.setAttribute("aria-label", "Sequência de imagens ilustrativas da casa");
    box.append(reel);
    meta.textContent = "Uma prévia em imagens. O filme completo da residência será publicado aqui.";

    const ims = $$("img", reel), bars = $$("i", bar);
    let cur = -1, timer;
    const show = (n) => {
      ims.forEach((x, j) => x.classList.toggle("on", j === n));
      bars.forEach((b, j) => { b.classList.toggle("on", j === n); b.classList.toggle("done", j < n); });
      cur = n;
    };
    const tick = () => { show((cur + 1) % ims.length); timer = setTimeout(tick, 6000); };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!timer) tick(); }
      else { clearTimeout(timer); timer = null; }
    }, { threshold: 0.25 }).observe(box);
    if (reduce) show(0);
  }

  /* ---------- plantas ---------- */
  async function renderPlans() {
    if (!$(".js-plan-stage")) { const dl = $(".js-plan-dl"); if (dl && S.planDownload) { dl.href = S.planDownload; dl.target = "_blank"; dl.rel = "noopener"; dl.hidden = false; } return; }
    const tog = $(".js-plan-toggle"), stage = $(".js-plan-stage");
    const ok = await Promise.all(S.plans.map((p) => probe(p.src)));
    const plans = S.plans.filter((_, i) => ok[i]);

    if (S.planDownload) {
      const a = $(".js-plan-dl");
      a.href = S.planDownload; a.target = "_blank"; a.rel = "noopener"; a.hidden = false;
    }

    if (!plans.length) {
      tog.remove();
      stage.classList.add("is-empty");
      stage.disabled = true;
      stage.removeAttribute("aria-label");
      stage.innerHTML = `<div class="plan__empty"><div><svg class="mark mark--lg" viewBox="0 0 48 64" aria-hidden="true"><use href="#mark"/></svg><p>Planta oficial em atualização</p><p>A versão cotada será publicada aqui assim que validada.</p></div></div>`;
      return;
    }
    let cur = 0;
    const im = new Image();
    im.decoding = "async"; im.loading = "lazy";
    stage.append(im);
    stage.insertAdjacentHTML("beforeend", `<span class="zoom-hint"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" stroke-width="1.8"/></svg>Ampliar</span>`);
    const set = (i) => {
      cur = i;
      im.src = plans[i].src; im.alt = plans[i].alt;
      $$("button", tog).forEach((b, j) => b.setAttribute("aria-selected", j === i));
    };
    if (plans.length > 1) {
      plans.forEach((p, i) => {
        const b = document.createElement("button");
        b.setAttribute("role", "tab"); b.textContent = p.label;
        b.addEventListener("click", () => set(i));
        tog.append(b);
      });
    } else tog.remove();
    set(0);
    stage.addEventListener("click", () =>
      openLB(plans.map((p) => ({ src: p.zoom || p.src, alt: p.alt, cap: `Planta ${p.label.toLowerCase()}`, sub: "Role para percorrer · toque para aproximar" })), cur, true)
    );
  }

  /* ---------- localização ---------- */
  function renderPlace() {
    const L = S.location, box = $(".js-place");
    if (!L.confirmed) {
      box.innerHTML = `<p class="place__pending">O endereço exato e as distâncias serão publicados assim que confirmados. Quer saber mais sobre a região? Fale com a gente.</p>`;
      return;
    }
    const frag = document.createDocumentFragment();
    if (L.neighborhood) { const p = document.createElement("p"); p.className = "place__region"; p.textContent = L.neighborhood; frag.append(p); }
    if (L.address) { const p = document.createElement("p"); p.className = "place__addr"; p.textContent = L.address; frag.append(p); }
    if (L.mapsEmbed) {
      const f = document.createElement("iframe");
      f.className = "place__map"; f.src = L.mapsEmbed; f.loading = "lazy";
      f.title = "Mapa da localização"; f.referrerPolicy = "no-referrer-when-downgrade";
      frag.append(f);
    }
    if (L.nearby && L.nearby.length) {
      const ul = document.createElement("ul"); ul.className = "near";
      L.nearby.forEach((n) => { const li = document.createElement("li"); li.innerHTML = "<span></span><span></span>"; li.children[0].textContent = n.place; li.children[1].textContent = n.time; ul.append(li); });
      frag.append(ul);
    }
    if (L.mapsLink) {
      const a = document.createElement("a"); a.className = "btn btn--ghost-light"; a.href = L.mapsLink; a.target = "_blank"; a.rel = "noopener";
      a.innerHTML = `Abrir no mapa <svg aria-hidden="true"><use href="#arrow"/></svg>`;
      frag.append(a);
    }
    box.append(frag);
  }

  /* ---------- contato ---------- */
  function renderContact() {
    const C = S.contact;
    let any = false;
    $$(".js-wa").forEach((a) => {
      const href = waLink(a.dataset.msg);
      if (!href) return;
      a.href = href; a.target = "_blank"; a.rel = "noopener"; a.hidden = false;
      if (!a.classList.contains("js-dock")) any = true;
    });
    if (S.downloads.book) { const b = $(".js-book"); b.href = S.downloads.book; b.hidden = false; any = true; }
    if (!any) $(".js-pending").hidden = false;

    const ag = $(".js-agent");
    const bits = [];
    if (C.agentName) bits.push(["b", C.agentName]);
    if (C.creci) bits.push(["span", C.creci]);
    if (C.phoneDisplay) bits.push(["span", C.phoneDisplay]);
    if (C.email) bits.push(["a", C.email, `mailto:${C.email}`]);
    if (C.instagram) bits.push(["a", "Instagram", C.instagram]);
    if (bits.length) {
      bits.forEach(([t, txt, href]) => {
        const e = document.createElement(t); e.textContent = txt;
        if (href) { e.href = href; if (href.startsWith("http")) { e.target = "_blank"; e.rel = "noopener"; } }
        ag.append(e);
      });
      ag.hidden = false;
    }
    $(".js-legal").textContent = S.legal;
    $(".js-year").textContent = new Date().getFullYear();
  }

  /* ---------- reveals ---------- */
  function initReveals() {
    const targets = [
      ...$$("[data-reveal]"),
      ...$$(".reveal-img"),
      ...$$(".lot"),
      ...$$(".tour-card"),
      ...new Set($$(".ln").map((l) => l.parentElement).filter((p) => !p.closest(".hero"))),
    ];
    if (reduce || !("IntersectionObserver" in window)) return targets.forEach((t) => t.classList.add("is-in"));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -12% 0px", threshold: 0.01 });
    targets.forEach((t) => io.observe(t));
  }

  /* ---------- texto que "acende" com o scroll ---------- */
  let scrubWords = [], scrubEl;
  function initScrub() {
    scrubEl = $(".js-scrub");
    if (!scrubEl) return;
    const words = scrubEl.textContent.trim().split(/\s+/);
    scrubEl.setAttribute("aria-label", scrubEl.textContent.trim());
    scrubEl.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w.replace(/</g, "&lt;")}</span>`).join(" ");
    scrubWords = $$(".w", scrubEl);
  }
  function updateScrub(vh) {
    if (!scrubEl || reduce) return;
    const r = scrubEl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const n = Math.round(p * scrubWords.length);
    scrubWords.forEach((w, i) => w.classList.toggle("on", i < n));
  }

  /* ---------- contador ---------- */
  function initCount() {
    // área construída oficial, quando informada, assume o destaque
    const A = S.areas || {};
    if (A.builtArea) {
      const n = $(".js-area-num"), cap = $(".js-area-cap");
      const f = (v) => (Number.isInteger(+v) ? String(+v) : Number(v).toFixed(2).replace(".", ","));
      n.dataset.to = A.builtArea;
      n.textContent = f(A.builtArea);
      if (cap) cap.innerHTML = `de área construída, num terreno de <b>6,00 × 31,10 m</b> (${f(A.lot)} m²). Da rua ao quintal:`;
    }
    $$(".js-count").forEach((el) => {
      const to = parseFloat(el.dataset.to);
      const dec = Number.isInteger(to) ? 0 : 2;
      const fmt = (v) => v.toFixed(dec).replace(".", ",");
      if (reduce) return;
      el.textContent = fmt(0);
      new IntersectionObserver(([e], o) => {
        if (!e.isIntersecting) return;
        o.disconnect();
        const t0 = performance.now(), D = 1600;
        const step = (t) => {
          const k = Math.min(1, (t - t0) / D), ease = 1 - Math.pow(1 - k, 4);
          el.textContent = fmt(to * ease);
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, { threshold: 0.4 }).observe(el);
    });
  }

  /* ---------- clipe curto no exterior (opcional) ---------- */
  function initClip() {
    const src = S.clips && S.clips.backyard;
    const v = $(".outside__clip");
    if (!src || reduce || saveData || !v) return;
    v.src = src; v.hidden = false;
    new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: 0.2 }).observe(v);
  }

  /* ---------- scroll: header, parallax, dock, scrub ---------- */
  const hdr = $(".hdr");
  const sections = $$("[data-header]");
  const parallax = $$("[data-parallax]");
  const dock = $(".js-dock");
  let lastY = scrollY, ticking = false;

  function onScroll() {
    ticking = false;
    const y = scrollY, vh = innerHeight;

    // header: tema conforme a seção sob ele
    const probeY = 30;
    let theme = "dark";
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= probeY && r.bottom > probeY) theme = s.dataset.header;
    }
    // bloco escuro aninhado (banheiros)
    hdr.dataset.theme = theme;
    hdr.classList.toggle("is-solid", y > vh * 0.5);
    if (!root.classList.contains("menu-open")) hdr.classList.toggle("is-hidden", y > lastY && y > vh * 0.9);
    lastY = y;

    if (!reduce) {
      parallax.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const sp = parseFloat(el.dataset.parallax) || 0.2;
        el.style.transform = `translate3d(0,${(-r.top * sp).toFixed(1)}px,0)`;
      });
    }
    updateScrub(vh);

    if (dock && !dock.hidden) {
      const c = $("#contato").getBoundingClientRect();
      const show = y > vh * 0.85 && c.top > vh * 0.9 && !root.classList.contains("menu-open") && !lb.open && !tourbox.open && !filmbox.open;
      dock.classList.toggle("is-on", show);
    }
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", () => requestAnimationFrame(onScroll));

  /* ---------- menu mobile ---------- */
  const menu = $("#menu"), mbtn = $(".hdr__menu");
  const setMenu = (open) => {
    if (open) { menu.hidden = false; void menu.offsetHeight; }
    root.classList.toggle("menu-open", open);
    document.body.classList.toggle("is-locked", open);
    mbtn.setAttribute("aria-expanded", open);
    $(".hdr__menu-label").textContent = open ? "Fechar" : "Menu";
    if (open) requestAnimationFrame(() => $("a", menu).focus({ preventScroll: true }));
    else setTimeout(() => { if (!root.classList.contains("menu-open")) menu.hidden = true; }, 900);
    onScroll();
  };
  mbtn.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && root.classList.contains("menu-open")) { setMenu(false); mbtn.focus(); } });

  /* ---------- lightbox ----------
     Fotos: faixa com rolagem lateral (deslizar, rodinha, arrastar) e
     seletor de barras embaixo. Planta: imagem única com zoom. */
  const lb = $(".lb");
  const lbImg = $(".lb__stage img", lb), lbStage = $(".lb__stage", lb);
  const lbTrack = $(".lb__track", lb), lbDots = $(".lb__dots", lb);
  let slides = [], li = 0, isPlanLB = false;
  function openLB(list, i, isPlan = false) {
    slides = list; li = i; isPlanLB = isPlan;
    lb.classList.toggle("lb--plan", isPlan);
    lbStage.hidden = !isPlan;
    lbTrack.hidden = isPlan;
    lbDots.replaceChildren();
    lbDots.hidden = list.length < 2;
    if (isPlan) {
      lbStage.classList.remove("is-zoom");
      lbStage.scrollTop = 0; lbStage.scrollLeft = 0;
      lbImg.src = list[i].src; lbImg.alt = list[i].alt;
    } else {
      lbTrack.replaceChildren(...list.map((s) => {
        const f = document.createElement("figure");
        f.className = "lb__slide";
        const im = new Image();
        im.src = s.src; im.alt = s.alt; im.decoding = "async"; im.draggable = false;
        f.append(im);
        return f;
      }));
    }
    list.forEach((s, j) => {
      const d = document.createElement("button");
      d.type = "button"; d.className = "lb__dot"; d.innerHTML = "<i></i>";
      d.setAttribute("aria-label", `Foto ${j + 1}: ${s.cap}`);
      d.addEventListener("click", () => goTo(j));
      lbDots.append(d);
    });
    lb.showModal();
    document.body.classList.add("is-locked");
    if (!isPlan) lbTrack.scrollLeft = i * lbTrack.clientWidth;
    setLB(i);
    onScroll();
  }
  function setLB(i) {
    li = i;
    const s = slides[i];
    $(".lb__count", lb).textContent = `${pad(i + 1)} / ${pad(slides.length)}`;
    const cap = $(".lb__cap", lb);
    cap.textContent = s.cap;
    if (s.sub) { const sm = document.createElement("small"); sm.textContent = s.sub; cap.append(sm); }
    $$(".lb__dot", lbDots).forEach((d, j) => {
      d.classList.toggle("on", j === i);
      if (j === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
    });
  }
  function goTo(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (isPlanLB) { lbImg.src = slides[i].src; lbImg.alt = slides[i].alt; lbStage.classList.remove("is-zoom"); setLB(i); return; }
    lbTrack.scrollTo({ left: i * lbTrack.clientWidth, behavior: reduce ? "auto" : "smooth" });
  }
  let lbRaf;
  lbTrack.addEventListener("scroll", () => {
    cancelAnimationFrame(lbRaf);
    lbRaf = requestAnimationFrame(() => {
      const i = Math.round(lbTrack.scrollLeft / lbTrack.clientWidth);
      if (i !== li && slides[i]) setLB(i);
    });
  }, { passive: true });
  scrollable(lbTrack);
  window.addEventListener("resize", () => { if (lb.open && !isPlanLB) lbTrack.scrollLeft = li * lbTrack.clientWidth; });
  $(".lb__close", lb).addEventListener("click", () => lb.close());
  lb.addEventListener("close", () => { document.body.classList.remove("is-locked"); onScroll(); });
  lb.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") goTo(li + 1); if (e.key === "ArrowLeft") goTo(li - 1); });
  // zoom só na planta
  lbImg.addEventListener("click", (e) => {
    const z = lbStage.classList.toggle("is-zoom");
    if (z) {
      const r = lbImg.getBoundingClientRect();
      requestAnimationFrame(() => {
        lbStage.scrollLeft = ((e.clientX - r.left) / r.width) * lbStage.scrollWidth - lbStage.clientWidth / 2;
        lbStage.scrollTop = ((e.clientY - r.top) / r.height) * lbStage.scrollHeight - lbStage.clientHeight / 2;
      });
    }
  });
})();

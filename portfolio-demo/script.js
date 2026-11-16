/* Monet portfolio demo — selection, hash share, theme, studio wall, lightbox */
(function () {
  const WORKS = window.WORKS;
  const PERIODS = window.PERIODS;
  const DEFAULT_ID = "wheatstacks";

  const $ = (id) => document.getElementById(id);
  const heroImg = $("hero-img");
  const heroNum = $("hero-num");
  const heroEn = $("hero-en");
  const heroZh = $("hero-zh");
  const lineupEl = $("lineup");
  const filtersEl = $("filters");

  let index = Math.max(0, WORKS.findIndex((w) => w.id === DEFAULT_ID));
  let period = "all";
  let wallColor = "#f3efe6";
  let lbZoom = 1;
  let lbX = 0;
  let lbY = 0;
  let dragging = false;
  let dragStart = null;

  function visibleIndexes() {
    return WORKS.map((w, i) => i).filter((i) => period === "all" || WORKS[i].period === period);
  }

  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.hidden = true; }, 2200);
  }

  function preload(src) {
    const img = new Image();
    img.src = src;
  }
  WORKS.forEach((w) => preload(w.image));

  function renderFilters() {
    filtersEl.innerHTML = "";
    PERIODS.forEach((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = p.label;
      b.dataset.period = p.id;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", p.id === period ? "true" : "false");
      if (p.id === period) b.classList.add("is-on");
      b.addEventListener("click", () => {
        period = p.id;
        const vis = visibleIndexes();
        if (vis.length && !vis.includes(index)) select(vis[0], { pushHash: true });
        renderFilters();
        renderLineup();
      });
      filtersEl.appendChild(b);
    });
  }

  function renderLineup() {
    lineupEl.innerHTML = "";
    WORKS.forEach((w, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "thumb";
      btn.dataset.id = w.id;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", i === index ? "true" : "false");
      btn.setAttribute("aria-label", w.num + " " + w.titleZh + "，" + w.year);
      if (i === index) btn.classList.add("is-on");
      if (period !== "all" && w.period !== period) btn.classList.add("is-dim");
      btn.innerHTML = '<img src="' + w.image + '" alt=""><span class="n">' + w.num + "</span>";
      btn.addEventListener("click", () => select(i, { pushHash: true }));
      lineupEl.appendChild(btn);
    });
  }

  function renderPalette(work) {
    const box = $("meta-palette");
    box.innerHTML = "";
    work.palette.forEach((hex) => {
      const s = document.createElement("span");
      s.style.background = hex;
      s.title = hex;
      box.appendChild(s);
    });
  }

  function renderCredits() {
    const ul = $("credit-list");
    ul.innerHTML = "";
    WORKS.forEach((w) => {
      const li = document.createElement("li");
      li.innerHTML =
        w.num + "　" + w.titleZh + "（" + w.titleEn + "），" + w.year +
        "。Claude Monet。" +
        '<a href="' + w.sourceUrl + '" target="_blank" rel="noopener">' + w.sourceName + "</a>。" +
        w.creditLine + "。" +
        '<a href="' + w.commonsUrl + '" target="_blank" rel="noopener">維基共享資源</a>。' +
        w.license + "。";
      ul.appendChild(li);
    });
  }

  function setHangSize(work) {
    const hang = $("hang");
    const wall = $("room-wall");
    // Wall represents 400cm wide × 280cm high
    const wallW = wall.clientWidth;
    const wallH = wall.clientHeight;
    const pxPerCm = Math.min(wallW / 400, wallH / 280);
    hang.style.width = (work.widthCm * pxPerCm) + "px";
    hang.style.height = (work.heightCm * pxPerCm) + "px";
    // Hang center at about 155 cm from the floor (eye level). Floor is 22% of room, wall is 78%.
    // Within the wall box, bottom of wall = 0 cm from floor... wait, wall element is only the wall.
    // Place painting center 155cm above floor. Wall height = 280cm, so from top of wall:
    // 280 - 155 = 125cm from the top of the wall to the center.
    const topPct = (125 / 280) * 100;
    hang.style.top = topPct + "%";
  }

  function paintWork(work, { animate } = { animate: true }) {
    heroNum.textContent = work.num;
    heroEn.textContent = work.titleEn;
    heroZh.textContent = work.titleZh;
    $("meta-year").textContent = work.year;
    $("meta-medium").textContent = work.mediumZh;
    $("meta-size").textContent = work.sizeZh;
    $("meta-story").textContent = work.story;
    $("meta-source").href = work.sourceUrl;
    $("meta-source").textContent = "來源：" + work.sourceName + "　·　" + work.license;
    $("enquiry-work").value = work.num + "　" + work.titleZh;
    renderPalette(work);

    if (animate) {
      heroImg.classList.remove("is-in");
      heroNum.classList.remove("is-in");
      window.requestAnimationFrame(() => {
        heroImg.src = work.image;
        heroImg.alt = work.alt;
        $("hang-img").src = work.image;
        $("hang-img").alt = work.alt;
        $("hang-label").textContent = work.num + "　" + work.titleZh + "　" + work.sizeZh;
        setHangSize(work);
        window.requestAnimationFrame(() => {
          heroImg.classList.add("is-in");
          heroNum.classList.add("is-in");
        });
      });
    } else {
      heroImg.src = work.image;
      heroImg.alt = work.alt;
      heroImg.classList.add("is-in");
      heroNum.classList.add("is-in");
      $("hang-img").src = work.image;
      $("hang-img").alt = work.alt;
      $("hang-label").textContent = work.num + "　" + work.titleZh + "　" + work.sizeZh;
      setHangSize(work);
    }
  }

  function hashFor(work, section) {
    if (section && section !== "gallery") return "#/" + section + "/" + work.id;
    return "#/w/" + work.id;
  }

  function select(i, { pushHash } = {}) {
    if (i < 0 || i >= WORKS.length) return;
    index = i;
    const work = WORKS[index];
    paintWork(work, { animate: true });
    renderLineup();
    if (pushHash) {
      const section = location.hash.indexOf("/studio") !== -1 ? "studio" : "gallery";
      history.replaceState(null, "", hashFor(work, section === "studio" ? "studio" : "gallery"));
    }
  }

  function applyHash() {
    const raw = (location.hash || "").replace(/^#/, "");
    const parts = raw.split("/").filter(Boolean);
    // accepted: w/id, studio/id, studio, about, contact, id
    let section = null;
    let id = null;
    if (parts[0] === "w" && parts[1]) { section = "gallery"; id = parts[1]; }
    else if (parts[0] === "studio") { section = "studio"; id = parts[1] || null; }
    else if (parts[0] === "about" || parts[0] === "contact" || parts[0] === "gallery") {
      section = parts[0];
    } else if (parts[0]) {
      id = parts[0];
    }
    if (id) {
      const i = WORKS.findIndex((w) => w.id === id);
      if (i >= 0) select(i, { pushHash: false });
    }
    if (section && section !== "gallery") {
      const el = document.getElementById(section);
      if (el) el.scrollIntoView();
    }
  }

  function next(dir) {
    const vis = visibleIndexes();
    if (!vis.length) return;
    let pos = vis.indexOf(index);
    if (pos < 0) pos = 0;
    const ni = vis[(pos + dir + vis.length) % vis.length];
    select(ni, { pushHash: true });
  }

  /* Theme */
  function applyTheme(theme) {
    const light = theme === "light";
    document.body.classList.toggle("theme-light", light);
    $("theme-btn").querySelector(".theme-btn-label").textContent = light ? "淺色展場" : "深色展場";
    localStorage.setItem("monet-theme", light ? "light" : "dark");
  }

  /* Share */
  $("share-btn").addEventListener("click", async () => {
    const work = WORKS[index];
    const url = location.origin + location.pathname + hashFor(work, "gallery");
    try {
      await navigator.clipboard.writeText(url);
      toast("已複製這件作品的連結");
    } catch (err) {
      toast(url);
    }
  });

  /* Studio controls */
  function setFrame(name) {
    $("room").dataset.frame = name;
    document.querySelectorAll("#frame-row button").forEach((b) => {
      b.classList.toggle("is-on", b.dataset.frame === name);
    });
    $("hang").style.setProperty("--floater-gap", wallColor);
  }
  function setLight(name) {
    $("room").dataset.light = name;
    document.querySelectorAll("#light-row button").forEach((b) => {
      b.classList.toggle("is-on", b.dataset.light === name);
    });
  }
  document.querySelectorAll("#frame-row button").forEach((b) => {
    b.addEventListener("click", () => setFrame(b.dataset.frame));
  });
  document.querySelectorAll("#light-row button").forEach((b) => {
    b.addEventListener("click", () => setLight(b.dataset.light));
  });
  document.querySelectorAll("#wall-colors button").forEach((b) => {
    b.addEventListener("click", () => {
      wallColor = b.dataset.wall;
      $("room-wall").style.background = wallColor;
      $("hang").style.setProperty("--floater-gap", wallColor);
      $("wall-name").textContent = b.dataset.name;
      document.querySelectorAll("#wall-colors button").forEach((x) => x.classList.remove("is-on"));
      b.classList.add("is-on");
    });
  });

  /* Lightbox */
  const lb = $("lightbox");
  const lbImg = $("lb-img");
  const lbStage = $("lb-stage");

  function applyLbTransform() {
    lbImg.style.transform = "translate(" + lbX + "px," + lbY + "px) scale(" + lbZoom + ")";
    $("lb-zoom-label").textContent = Math.round(lbZoom * 100) + "%";
  }
  function resetLb() {
    lbZoom = 1;
    lbX = 0;
    lbY = 0;
    applyLbTransform();
  }
  function openLightbox() {
    const work = WORKS[index];
    lb.hidden = false;
    lbImg.src = work.image;
    lbImg.alt = work.alt;
    $("lb-caption").textContent = work.num + "　" + work.titleZh + "　·　滾輪或按鈕放大，拖曳移動";
    resetLb();
    $("lb-close").focus();
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lb.hidden = true;
    document.body.style.overflow = "";
  }

  $("zoom-btn").addEventListener("click", openLightbox);
  $("studio-zoom").addEventListener("click", openLightbox);
  $("lb-close").addEventListener("click", closeLightbox);
  $("lb-in").addEventListener("click", () => { lbZoom = Math.min(5, lbZoom + 0.5); applyLbTransform(); });
  $("lb-out").addEventListener("click", () => { lbZoom = Math.max(1, lbZoom - 0.5); applyLbTransform(); });
  $("lb-reset").addEventListener("click", resetLb);
  $("lb-prev").addEventListener("click", () => { next(-1); openLightbox(); });
  $("lb-next").addEventListener("click", () => { next(1); openLightbox(); });
  lbStage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.2 : 0.2;
    lbZoom = Math.min(5, Math.max(1, lbZoom + delta));
    applyLbTransform();
  }, { passive: false });
  lbStage.addEventListener("pointerdown", (e) => {
    if (lbZoom <= 1) return;
    dragging = true;
    lbStage.classList.add("is-drag");
    dragStart = { x: e.clientX - lbX, y: e.clientY - lbY, id: e.pointerId };
    lbStage.setPointerCapture(e.pointerId);
  });
  lbStage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    lbX = e.clientX - dragStart.x;
    lbY = e.clientY - dragStart.y;
    applyLbTransform();
  });
  function endDrag() {
    dragging = false;
    lbStage.classList.remove("is-drag");
  }
  lbStage.addEventListener("pointerup", endDrag);
  lbStage.addEventListener("pointercancel", endDrag);

  $("demo-submit").addEventListener("click", () => {
    toast("此為示範表單，沒有送出任何資料");
  });

  $("theme-btn").addEventListener("click", () => {
    applyTheme(document.body.classList.contains("theme-light") ? "dark" : "light");
  });

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "Escape" && !lb.hidden) { closeLightbox(); return; }
    if (e.key === "ArrowRight") { next(1); if (!lb.hidden) openLightbox(); }
    if (e.key === "ArrowLeft") { next(-1); if (!lb.hidden) openLightbox(); }
    if ((e.key === "+" || e.key === "=") && !lb.hidden) { lbZoom = Math.min(5, lbZoom + 0.5); applyLbTransform(); }
    if ((e.key === "-" || e.key === "_") && !lb.hidden) { lbZoom = Math.max(1, lbZoom - 0.5); applyLbTransform(); }
  });

  window.addEventListener("hashchange", applyHash);
  window.addEventListener("resize", () => setHangSize(WORKS[index]));

  /* init */
  renderFilters();
  renderLineup();
  renderCredits();
  const savedTheme = localStorage.getItem("monet-theme") || "dark";
  applyTheme(savedTheme);
  paintWork(WORKS[index], { animate: false });
  if (location.hash) applyHash();
  else history.replaceState(null, "", hashFor(WORKS[index], "gallery"));
})();

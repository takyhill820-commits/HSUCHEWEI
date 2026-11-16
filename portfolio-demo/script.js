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
    if (window.WHEAT_SERIES) {
      window.WHEAT_SERIES.forEach(function (w) {
        if (WORKS.some(function (x) { return x.sourceUrl === w.sourceUrl; })) return;
        const li = document.createElement("li");
        li.innerHTML = "麥堆系列　" + w.titleZh + "（" + w.titleEn + "），" + w.year +
          "。Claude Monet。" +
          '<a href="' + w.sourceUrl + '" target="_blank" rel="noopener">' + w.sourceName + "</a>。" +
          w.creditLine + "。" +
          '<a href="' + w.commonsUrl + '" target="_blank" rel="noopener">維基共享資源</a>。' +
          w.license + "。";
        ul.appendChild(li);
      });
    }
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
        loadExtras(work);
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
      loadExtras(work);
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
    else if (parts[0] === "light") { section = "light"; if (parts[1]) jumpLight(parts[1]); }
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



  /* ===== 走進畫裡 / 作畫過程 / 一天的光線 ===== */
  let depthView = null;
  let depthOn = false;
  let tiltOn = false;
  const maskImg = new Image();
  maskImg.src = "stroke-mask.jpg";
  const processTmp = document.createElement("canvas");
  const processMask = document.createElement("canvas");

  function loadExtras(work) {
    const sk = $("hero-sketch");
    const bl = $("hero-block");
    if (sk) sk.src = work.sketch;
    if (bl) bl.src = work.block;
    const slider = $("process-slider");
    if (slider) {
      slider.value = "100";
      $("process-stage-label").textContent = "完成";
    }
    if ($("process-fx")) $("process-fx").classList.remove("is-on");
    if (depthView && work.depth) {
      depthView.setSources(work.image, work.depth).then(function () {
        applyDepthVisibility();
      });
    }
  }

  function applyDepthVisibility() {
    const slider = $("process-slider");
    const t = slider ? parseFloat(slider.value) : 100;
    const want = depthOn && t >= 99.5 && depthView && depthView.supported && depthView.ready;
    if (depthView) depthView.setEnabled(want);
    const shot = $("hero-shot");
    if (shot) shot.classList.toggle("is-depth", !!want);
  }

  function pointerNorm(e, el) {
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
    const y = -(((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1);
    return { x: x, y: y };
  }

  function initDepth() {
    const canvas = $("hero-gl");
    const shot = $("hero-shot");
    const btn = $("depth-btn");
    const tiltBtn = $("tilt-btn");
    if (!canvas || !window.DepthView) return;
    depthView = new window.DepthView();
    const ok = depthView.attach(canvas);
    if (!ok) {
      btn.addEventListener("click", function () {
        toast("這個瀏覽器沒有 WebGL，深度效果無法開啟。畫面仍可正常瀏覽。");
      });
      return;
    }
    btn.addEventListener("click", function () {
      depthOn = !depthOn;
      btn.setAttribute("aria-pressed", depthOn ? "true" : "false");
      if (depthOn && parseFloat($("process-slider").value) < 99.5) {
        $("process-slider").value = "100";
        $("process-stage-label").textContent = "完成";
        $("process-fx").classList.remove("is-on");
      }
      applyDepthVisibility();
      if (depthOn) {
        toast("移動游標或在畫面上拖曳，走進層次。手機可開啟傾斜。");
        const needsPerm = typeof DeviceOrientationEvent !== "undefined" &&
          typeof DeviceOrientationEvent.requestPermission === "function";
        const maybeTilt = "DeviceOrientationEvent" in window;
        if (maybeTilt) {
          tiltBtn.hidden = false;
          if (!needsPerm) enableTilt();
        }
      } else {
        depthView.resetPointer();
        tiltBtn.hidden = true;
      }
    });

    let draggingDepth = false;
    shot.addEventListener("pointermove", function (e) {
      if (!depthOn) return;
      if (e.pointerType === "touch" && !draggingDepth) return;
      const p = pointerNorm(e, shot);
      depthView.setPointer(p.x, p.y);
    });
    shot.addEventListener("pointerdown", function (e) {
      if (!depthOn) return;
      if (e.pointerType === "touch" || e.pointerType === "pen") {
        draggingDepth = true;
        shot.setPointerCapture(e.pointerId);
        const p = pointerNorm(e, shot);
        depthView.setPointer(p.x, p.y);
      }
    });
    shot.addEventListener("pointerup", function () {
      draggingDepth = false;
      if (depthOn && !tiltOn) depthView.resetPointer();
    });
    shot.addEventListener("pointerleave", function () {
      if (depthOn && !draggingDepth && !tiltOn) depthView.resetPointer();
    });

    tiltBtn.addEventListener("click", function () {
      const req = DeviceOrientationEvent.requestPermission;
      if (typeof req === "function") {
        req.call(DeviceOrientationEvent).then(function (state) {
          if (state === "granted") enableTilt();
          else toast("沒有取得傾斜權限，仍可用手指拖曳。");
        }).catch(function () { toast("沒有取得傾斜權限，仍可用手指拖曳。"); });
      } else {
        enableTilt();
      }
    });
  }

  function enableTilt() {
    if (tiltOn) return;
    tiltOn = true;
    $("tilt-btn").textContent = "傾斜已開";
    $("tilt-btn").setAttribute("aria-pressed", "true");
    window.addEventListener("deviceorientation", function (e) {
      if (!depthOn || e.gamma == null) return;
      const x = Math.max(-1, Math.min(1, e.gamma / 22));
      const y = Math.max(-1, Math.min(1, -((e.beta || 0) - 45) / 30));
      depthView.setPointer(x, y);
    });
  }

  function processLabel(t) {
    if (t < 28) return "素描";
    if (t < 62) return "舖色";
    if (t < 96) return "筆觸顯現";
    return "完成";
  }

  function initProcess() {
    const slider = $("process-slider");
    slider.addEventListener("input", function () {
      const t = parseFloat(slider.value);
      $("process-stage-label").textContent = processLabel(t);
      renderProcess();
      applyDepthVisibility();
    });
  }

  function renderProcess() {
    const slider = $("process-slider");
    const t = slider ? parseFloat(slider.value) : 100;
    const c = $("process-fx");
    const sketch = $("hero-sketch");
    const block = $("hero-block");
    const final = $("hero-img");
    if (!c) return;
    const shot = $("hero-shot");
    if (t >= 99.5) {
      c.hidden = false;
      c.classList.remove("is-on");
      if (shot) shot.classList.remove("is-process");
      applyDepthVisibility();
      return;
    }
    c.hidden = false;
    c.classList.add("is-on");
    if (shot) shot.classList.add("is-process");
    const cssW = Math.max(1, final.clientWidth || final.naturalWidth || 800);
    const cssH = Math.max(1, final.clientHeight || final.naturalHeight || 500);
    const cap = 900;
    const scale = Math.min(1, cap / cssW);
    const w = Math.max(1, Math.round(cssW * scale));
    const h = Math.max(1, Math.round(cssH * scale));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    if (t <= 45) {
      const u = t / 45;
      if (sketch.naturalWidth) ctx.drawImage(sketch, 0, 0, w, h);
      ctx.globalAlpha = u;
      if (block.naturalWidth) ctx.drawImage(block, 0, 0, w, h);
      ctx.globalAlpha = 1;
      return;
    }
    const u = (t - 45) / 55;
    if (block.naturalWidth) ctx.drawImage(block, 0, 0, w, h);
    if (!final.naturalWidth || !maskImg.naturalWidth) {
      ctx.globalAlpha = u;
      if (final.naturalWidth) ctx.drawImage(final, 0, 0, w, h);
      ctx.globalAlpha = 1;
      return;
    }
    processTmp.width = w;
    processTmp.height = h;
    processMask.width = w;
    processMask.height = h;
    const tctx = processTmp.getContext("2d");
    const mctx = processMask.getContext("2d");
    tctx.clearRect(0, 0, w, h);
    tctx.drawImage(final, 0, 0, w, h);
    mctx.clearRect(0, 0, w, h);
    mctx.drawImage(maskImg, 0, 0, w, h);
    const data = mctx.getImageData(0, 0, w, h);
    const a = data.data;
    const cutoff = u * 255;
    for (let i = 0; i < a.length; i += 4) {
      const v = a[i];
      let alpha = (cutoff - (v - 16)) / 32;
      if (alpha < 0) alpha = 0;
      else if (alpha > 1) alpha = 1;
      a[i] = 255;
      a[i + 1] = 255;
      a[i + 2] = 255;
      a[i + 3] = (alpha * 255) | 0;
    }
    mctx.putImageData(data, 0, 0);
    tctx.globalCompositeOperation = "destination-in";
    tctx.drawImage(processMask, 0, 0);
    tctx.globalCompositeOperation = "source-over";
    ctx.drawImage(processTmp, 0, 0);
  }

  let lightPos = 0;
  function initLight() {
    const series = window.WHEAT_SERIES || [];
    const frames = $("light-frames");
    const stops = $("light-stops");
    if (!frames || !series.length) return;
    series.forEach(function (w, i) {
      const img = document.createElement("img");
      img.src = w.image;
      img.alt = w.titleZh + "，" + w.year;
      img.dataset.index = String(i);
      frames.appendChild(img);
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = w.kicker;
      b.addEventListener("click", function () {
        $("light-slider").value = String((i / (series.length - 1)) * 100);
        setLightPos(i);
        history.replaceState(null, "", "#/light/" + w.id);
      });
      stops.appendChild(b);
    });
    $("light-slider").addEventListener("input", function () {
      const n = series.length;
      const x = (parseFloat($("light-slider").value) / 100) * (n - 1);
      setLightPos(x);
    });
    setLightPos(0);
  }

  function setLightPos(x) {
    const series = window.WHEAT_SERIES || [];
    const n = series.length;
    if (!n) return;
    x = Math.max(0, Math.min(n - 1, x));
    lightPos = x;
    const i = Math.floor(x + 1e-6);
    const f = Math.min(1, Math.max(0, x - i));
    const imgs = $("light-frames").querySelectorAll("img");
    imgs.forEach(function (img, k) {
      let op = 0;
      if (k === i) op = 1 - f;
      if (k === i + 1) op = f;
      if (i === n - 1 && k === i) op = 1;
      img.style.opacity = String(op);
    });
    const show = (f >= 0.5 && i + 1 < n) ? series[i + 1] : series[Math.min(i, n - 1)];
    $("light-kicker").textContent = show.kicker;
    $("light-title-zh").textContent = show.titleZh;
    $("light-title-en").textContent = show.titleEn;
    $("light-meta").textContent = show.year + "　·　" + show.mediumZh + "　·　" + show.sizeZh;
    $("light-note").textContent = show.note;
    $("light-source").innerHTML = '<a href="' + show.sourceUrl + '" target="_blank" rel="noopener">來源：' +
      show.sourceName + "</a>　·　" + show.license +
      '　·　<a href="' + show.commonsUrl + '" target="_blank" rel="noopener">維基共享資源</a>';
    $("light-stops").querySelectorAll("button").forEach(function (b, k) {
      b.classList.toggle("is-on", series[k] === show);
    });
  }

  function jumpLight(id) {
    const series = window.WHEAT_SERIES || [];
    const i = series.findIndex(function (w) { return w.id === id; });
    if (i < 0) return;
    $("light-slider").value = String((i / (series.length - 1)) * 100);
    setLightPos(i);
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
  window.addEventListener("resize", () => {
    setHangSize(WORKS[index]);
    if (depthView) depthView.resize();
    if (parseFloat($("process-slider").value) < 99.5) renderProcess();
  });

  /* init */
  renderFilters();
  renderLineup();
  renderCredits();
  initDepth();
  initProcess();
  initLight();
  const savedTheme = localStorage.getItem("monet-theme") || "dark";
  applyTheme(savedTheme);
  paintWork(WORKS[index], { animate: false });
  if (location.hash) applyHash();
  else history.replaceState(null, "", hashFor(WORKS[index], "gallery"));
})();

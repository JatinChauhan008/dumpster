// The built-in reader. Shows a PDF inside the site using PDF.js, which only loads when someone opens a file.
// To update PDF.js, add its new folder in vendor/ and change the name here.
const PDFJS = new URL("vendor/pdfjs-6.5.438/", document.baseURI).href;
const MAX_CANVAS = 16e6; // pixels; phones refuse bigger ones
const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];

let closeCurrent = null;
// staying: another file is about to open, so keep full screen on.
function closeReader(staying) {
  closeCurrent?.();
  closeCurrent = null;
  document.body.classList.remove("reading");
  if (!staying && document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

function readerPage({ file, subject }) {
  document.title = `${file.name} | ${SITE.title}`;
  document.body.classList.add("reading");
  const saved = "page:" + file.path;
  const pages = []; // { box, ratio, page, canvas, text, task, busy }
  let pdfjs, doc, loading, watcher, closed = false, current = 1, zoom = 1, lastWidth = 0;

  const button = (label, text, onclick) => el("button", { type: "button", className: "tool", ariaLabel: label, title: label, onclick }, text);
  const number = el("input", { type: "number", min: 1, value: 1, disabled: true, ariaLabel: "Page number" });
  const total = el("span", {}, "of –");
  const out = button("Zoom out", "−", () => step(-1));
  const level = el("span", { className: "level" }, "100%");
  const into = button("Zoom in", "+", () => step(1));
  const viewer = el("div", { className: "viewer", tabIndex: 0, role: "region", ariaLabel: file.name });
  const note = el("p", { className: "note", role: "status" }, "Opening…");
  const files = fileList();
  const toggle = el("button", { type: "button", className: "tool wide", ariaExpanded: "false", onclick: () => showFiles(files.hidden) }, "Files");

  function showFiles(show) {
    files.hidden = !show;
    toggle.ariaExpanded = String(show);
  }

  function fileList() {
    return el("nav", { className: "files", ariaLabel: "Files in this subject" }, ...subject.groups.flatMap((g) => {
      const list = g.files.filter(canRead);
      return list.length ? [el("h2", {}, g.group), el("ul", {}, ...list.map((f) => {
        const a = el("a", { href: readLink(f) }, f.name.replace(/\.\w+$/, ""));
        if (f === file) a.setAttribute("aria-current", "page");
        return el("li", {}, a);
      }))] : [];
    }));
  }

  main.replaceChildren(el("div", { className: "reader" },
    el("div", { className: "bar" },
      el("a", { className: "tool wide", href: linkTo(subject), ariaLabel: `Back to ${subject.name}` }, "← Back"),
      toggle,
      el("h1", {}, file.name.replace(/\.\w+$/, "")),
      el("div", { className: "tools" },
        el("label", { className: "at" }, number, total),
        out, level, into,
        ...(document.fullscreenEnabled ? [button("Full screen", "⛶", () =>
          (document.fullscreenElement ? document.exitFullscreen() : main.requestFullscreen()).catch(() => {}))] : []),
        el("a", { className: "tool wide", href: fileUrl(file.path), download: file.name }, "Download"))),
    el("div", { className: "desk" }, files, el("div", { className: "stage" }, viewer, note))));
  showFiles(matchMedia("(min-width: 1000px)").matches);
  files.querySelector("[aria-current]")?.scrollIntoView({ block: "center" });

  const pageWidth = () => Math.floor(Math.min(viewer.clientWidth - 24, 900) * zoom);

  function setSize(p) {
    const w = pageWidth();
    p.box.style.width = `${w}px`;
    p.box.style.height = `${Math.round(w * p.ratio)}px`;
  }

  function clear(p) {
    p.task?.cancel();
    p.text?.cancel();
    p.task = p.text = null;
    p.token = null;
    p.box.replaceChildren();
    if (p.canvas) p.canvas.width = p.canvas.height = 0; // frees the memory straight away on phones
    p.canvas = null;
  }

  async function draw(p, n) {
    if (p.token) return;
    const token = (p.token = {});
    const stale = () => closed || p.token !== token;
    try {
      const page = await doc.getPage(n);
      if (stale()) return;
      const base = page.getViewport({ scale: 1 });
      const ratio = base.height / base.width;
      if (Math.abs(ratio - p.ratio) > 0.001) {
        // Pages can differ in shape. If one above changes height, keep what's on screen still.
        const above = p.box.offsetTop + p.box.offsetHeight <= viewer.scrollTop, before = p.box.offsetHeight;
        p.ratio = ratio;
        setSize(p);
        if (above) viewer.scrollTop += p.box.offsetHeight - before;
      }
      const viewport = page.getViewport({ scale: pageWidth() / base.width });
      const sharp = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MAX_CANVAS / (viewport.width * viewport.height)));
      const canvas = p.canvas = el("canvas", { width: Math.floor(viewport.width * sharp), height: Math.floor(viewport.height * sharp) });
      const layer = el("div", { className: "textLayer" });
      p.box.style.setProperty("--total-scale-factor", viewport.scale * page.userUnit);
      p.box.replaceChildren(canvas, layer);
      p.task = page.render({ canvas, viewport, transform: [sharp, 0, 0, sharp, 0, 0] });
      await p.task.promise;
      if (stale()) return;
      p.text = new pdfjs.TextLayer({ textContentSource: page.streamTextContent(), container: layer, viewport });
      await p.text.render();
    } catch (err) {
      if (!stale()) {
        console.error(err);
        p.box.replaceChildren(el("p", { className: "bad-page" }, `Page ${n} couldn't be shown.`));
      }
    }
  }

  function watch() {
    watcher?.disconnect();
    watcher = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const n = Number(e.target.dataset.page), p = pages[n - 1];
        e.isIntersecting ? draw(p, n) : clear(p);
      }
    }, { root: viewer, rootMargin: "100% 0px" });
    pages.forEach((p) => watcher.observe(p.box));
  }

  function goTo(n) {
    viewer.scrollTop = pages[n - 1].box.offsetTop - 12;
    update();
  }

  function update() {
    if (!pages.length || closed) return;
    const line = viewer.scrollTop + viewer.clientHeight / 3;
    let n = pages.findIndex((p) => p.box.offsetTop > line);
    n = n < 0 ? pages.length : Math.max(n, 1);
    // The last pages can be too short to reach the line.
    if (viewer.scrollTop > 0 && viewer.scrollTop + viewer.clientHeight >= viewer.scrollHeight - 2) n = pages.length;
    if (n === current) return;
    current = n;
    if (document.activeElement !== number) number.value = n;
    try { localStorage.setItem(saved, n); } catch {}
  }

  // Redraw at the new size, keeping the same spot of the same page in view.
  function resize() {
    if (!pages.length || closed) return;
    lastWidth = viewer.clientWidth;
    const p = pages[current - 1];
    const spot = (viewer.scrollTop - p.box.offsetTop) / p.box.offsetHeight;
    pages.forEach((q) => { clear(q); setSize(q); });
    viewer.scrollTop = p.box.offsetTop + spot * p.box.offsetHeight;
    viewer.scrollLeft = (viewer.scrollWidth - viewer.clientWidth) / 2;
    watch();
  }

  function step(by) {
    const i = ZOOMS.indexOf(zoom) + by;
    if (!ZOOMS[i]) return;
    zoom = ZOOMS[i];
    level.textContent = `${zoom * 100}%`;
    out.disabled = i === 0;
    into.disabled = i === ZOOMS.length - 1;
    resize();
  }

  number.addEventListener("change", () => {
    const n = Math.min(Math.max(Math.round(Number(number.value)) || current, 1), pages.length);
    number.value = n;
    goTo(n);
  });
  viewer.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  let timer;
  const sizes = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (viewer.clientWidth !== lastWidth) resize(); }, 150);
  });

  closeCurrent = () => {
    closed = true;
    clearTimeout(timer);
    watcher?.disconnect();
    sizes.disconnect();
    pages.forEach(clear);
    loading?.destroy();
  };

  (async () => {
    try {
      pdfjs = await import(PDFJS + "pdf.min.mjs");
      if (closed) return;
      pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.mjs";
      loading = pdfjs.getDocument({
        url: new URL(fileUrl(file.view || file.path), document.baseURI).href,
        cMapUrl: PDFJS + "cmaps/", standardFontDataUrl: PDFJS + "standard_fonts/", wasmUrl: PDFJS + "wasm/", iccUrl: PDFJS + "iccs/",
        disableWorkerRendering: true,
      });
      loading.onProgress = ({ loaded, total: all }) => {
        if (!closed && !doc && all) note.textContent = `Opening… ${Math.min(100, Math.round((loaded / all) * 100))}%`;
      };
      doc = await loading.promise;
      const first = (await doc.getPage(1)).getViewport({ scale: 1 });
      if (closed) return;
      for (let n = 1; n <= doc.numPages; n++) {
        const p = { box: el("div", { className: "sheet" }), ratio: first.height / first.width };
        p.box.dataset.page = n;
        setSize(p);
        pages.push(p);
      }
      viewer.append(...pages.map((p) => p.box));
      lastWidth = viewer.clientWidth;
      total.textContent = `of ${doc.numPages}`;
      number.max = doc.numPages;
      number.disabled = false;
      note.hidden = true;

      let start = 1;
      try { start = Math.min(Number(localStorage.getItem(saved)) || 1, doc.numPages); } catch {}
      if (start > 1) {
        goTo(start);
        note.replaceChildren(`Continuing from page ${start} `, el("button", { type: "button", onclick: () => { goTo(1); note.hidden = true; } }, "Start over"));
        note.hidden = false;
        setTimeout(() => { note.hidden = true; }, 6000);
      }
      watch();
      sizes.observe(viewer);
      if (document.activeElement === document.body || document.activeElement === main) viewer.focus({ preventScroll: true });
    } catch (err) {
      if (closed) return;
      console.error(err);
      note.textContent = "This file couldn't be opened here. Use Download to open it on your device.";
      note.hidden = false;
    }
  })();
}

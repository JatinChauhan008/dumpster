// Draws a PDF inside an element using PDF.js, which only loads when someone opens a file. The controls are in components/Reader.js.
// To update PDF.js, add its new folder in public/vendor/ and change the name here.
import { BASE } from "./site";

const PDFJS = `${BASE}/vendor/pdfjs-6.5.438/`;
const MAX_CANVAS = 16e6; // pixels; phones refuse bigger ones
export const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];

const div = (className) => Object.assign(document.createElement("div"), { className });

export function openPdf(viewer, url, { onProgress, onReady, onPage, onError }) {
  const pages = []; // { box, ratio, page, canvas, text, task, busy }
  let pdfjs, doc, loading, watcher, closed = false, current = 1, zoom = 1, lastWidth = 0;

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
      const canvas = p.canvas = Object.assign(document.createElement("canvas"), { width: Math.floor(viewport.width * sharp), height: Math.floor(viewport.height * sharp) });
      const layer = div("textLayer");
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
        const text = div("bad-page");
        text.textContent = `Page ${n} couldn't be shown.`;
        p.box.replaceChildren(text);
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
    onPage(n);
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

  const onScroll = () => requestAnimationFrame(update);
  viewer.addEventListener("scroll", onScroll, { passive: true });
  let timer;
  const sizes = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (viewer.clientWidth !== lastWidth) resize(); }, 150);
  });

  (async () => {
    try {
      const at = new URL(PDFJS, location.href).href;
      pdfjs = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ at + "pdf.min.mjs");
      if (closed) return;
      pdfjs.GlobalWorkerOptions.workerSrc = at + "pdf.worker.min.mjs";
      loading = pdfjs.getDocument({
        url: new URL(url, location.href).href,
        cMapUrl: at + "cmaps/", standardFontDataUrl: at + "standard_fonts/", wasmUrl: at + "wasm/", iccUrl: at + "iccs/",
        disableWorkerRendering: true,
      });
      loading.onProgress = ({ loaded, total }) => {
        if (!closed && !doc && total) onProgress(Math.min(100, Math.round((loaded / total) * 100)));
      };
      doc = await loading.promise;
      const first = (await doc.getPage(1)).getViewport({ scale: 1 });
      if (closed) return;
      for (let n = 1; n <= doc.numPages; n++) {
        const p = { box: div("sheet"), ratio: first.height / first.width };
        p.box.dataset.page = n;
        setSize(p);
        pages.push(p);
      }
      viewer.append(...pages.map((p) => p.box));
      lastWidth = viewer.clientWidth;
      onReady(doc.numPages);
      watch();
      sizes.observe(viewer);
    } catch (err) {
      if (closed) return;
      console.error(err);
      onError();
    }
  })();

  return {
    goTo,
    pageCount: () => pages.length,
    setZoom(to) { zoom = to; resize(); },
    close() {
      closed = true;
      clearTimeout(timer);
      watcher?.disconnect();
      sizes.disconnect();
      viewer.removeEventListener("scroll", onScroll);
      pages.forEach(clear);
      loading?.destroy();
      viewer.replaceChildren();
    },
  };
}

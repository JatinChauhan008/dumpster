"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SITE, findRead, linkTo, readLink, canRead, assetUrl } from "../lib/site";
import { openPdf, ZOOMS } from "../lib/pdf-viewer";

const withoutType = (name) => name.replace(/\.\w+$/, "");

export default function Reader() {
  const found = findRead(useSearchParams().get("file"));
  const reading = Boolean(found);
  // Kept while moving between files, so full screen stays on.
  useEffect(() => {
    if (!reading) return;
    document.body.classList.add("reading");
    return () => {
      document.body.classList.remove("reading");
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [reading]);
  if (!found) return <><h1>File not found</h1><p className="lead">It may have been moved or renamed. <Link href="/">See all subjects</Link></p></>;
  return <Document key={found.file.path} {...found} />;
}

function Document({ file, subject }) {
  const viewer = useRef(null), number = useRef(null), files = useRef(null), pdf = useRef(null);
  const [total, setTotal] = useState(0);
  const [zoom, setZoom] = useState(ZOOMS.indexOf(1));
  const [note, setNote] = useState("Opening…");
  const [resumed, setResumed] = useState(0); // the page it continued from
  const [showFiles, setShowFiles] = useState(false);
  const [canFill, setCanFill] = useState(false);

  // Next.js puts the page's own title in the tab slightly later when a file is opened directly, so set it again then.
  useEffect(() => {
    const title = `${file.name} | ${SITE.title}`;
    const set = () => { if (document.title !== title && /\/read\/?$/.test(location.pathname)) document.title = title; };
    set();
    const watcher = new MutationObserver(set);
    watcher.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watcher.disconnect();
  }, [file]);

  useEffect(() => {
    setShowFiles(matchMedia("(min-width: 1000px)").matches);
    setCanFill(document.fullscreenEnabled);
  }, []);
  useEffect(() => {
    if (showFiles) files.current.querySelector("[aria-current]")?.scrollIntoView({ block: "center" });
  }, [showFiles]);

  useEffect(() => {
    const saved = "page:" + file.path;
    const box = viewer.current, field = number.current;
    let timer, current = 1;
    const doc = pdf.current = openPdf(box, assetUrl(file.view || file.path), {
      onProgress: (percent) => setNote(`Opening… ${percent}%`),
      onPage(n) {
        current = n;
        if (document.activeElement !== field) field.value = n;
        try { localStorage.setItem(saved, n); } catch {}
      },
      onReady(pages) {
        setTotal(pages);
        setNote("");
        let start = 1;
        try { start = Math.min(Number(localStorage.getItem(saved)) || 1, pages); } catch {}
        if (start > 1) {
          doc.goTo(start);
          setResumed(start);
          timer = setTimeout(() => setResumed(0), 6000);
        }
        if (document.activeElement === document.body || document.activeElement.id === "main") box.focus({ preventScroll: true });
      },
      onError: () => setNote("This file couldn't be opened here. Use Download to open it on your device."),
    });
    // The browser's own change event: it waits for Enter or leaving the box, unlike React's.
    const jump = () => {
      const n = Math.min(Math.max(Math.round(Number(field.value)) || current, 1), doc.pageCount());
      field.value = n;
      doc.goTo(n);
    };
    field.addEventListener("change", jump);
    return () => { clearTimeout(timer); field.removeEventListener("change", jump); doc.close(); };
  }, [file]);

  function step(by) {
    pdf.current.setZoom(ZOOMS[zoom + by]);
    setZoom(zoom + by);
  }
  const fullScreen = () => (document.fullscreenElement ? document.exitFullscreen() : document.getElementById("main").requestFullscreen()).catch(() => {});

  return (
    <div className="reader">
      <div className="bar">
        <Link className="tool wide" href={linkTo(subject)} aria-label={`Back to ${subject.name}`}>← Back</Link>
        <button type="button" className="tool wide" aria-expanded={showFiles} onClick={() => setShowFiles(!showFiles)}>Files</button>
        <h1>{withoutType(file.name)}</h1>
        <div className="tools">
          <label className="at"><input ref={number} type="number" min={1} max={total || undefined} defaultValue={1} disabled={!total} aria-label="Page number" /><span>of {total || "–"}</span></label>
          <button type="button" className="tool" aria-label="Zoom out" title="Zoom out" disabled={zoom === 0} onClick={() => step(-1)}>−</button>
          <span className="level">{ZOOMS[zoom] * 100}%</span>
          <button type="button" className="tool" aria-label="Zoom in" title="Zoom in" disabled={zoom === ZOOMS.length - 1} onClick={() => step(1)}>+</button>
          {canFill && <button type="button" className="tool" aria-label="Full screen" title="Full screen" onClick={fullScreen}>⛶</button>}
          <a className="tool wide" href={assetUrl(file.path)} download={file.name}>Download</a>
        </div>
      </div>
      <div className="desk">
        <nav className="files" aria-label="Files in this subject" ref={files} hidden={!showFiles}>
          {subject.groups.map((g) => [g, g.files.filter(canRead)]).filter(([, list]) => list.length).map(([g, list]) => (
            <div key={g.group}>
              <h2>{g.group}</h2>
              <ul>{list.map((f) => <li key={f.path}><Link href={readLink(f)} prefetch={false} aria-current={f === file ? "page" : undefined}>{withoutType(f.name)}</Link></li>)}</ul>
            </div>
          ))}
        </nav>
        <div className="stage">
          <div className="viewer" ref={viewer} tabIndex={0} role="region" aria-label={file.name} />
          <p className="note" role="status" hidden={!note && !resumed}>
            {note || <>Continuing from page {resumed} <button type="button" onClick={() => { pdf.current.goTo(1); setResumed(0); }}>Start over</button></>}
          </p>
        </div>
      </div>
    </div>
  );
}

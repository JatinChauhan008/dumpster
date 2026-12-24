"use client";
import { useEffect, useRef, useState } from "react";
import { videoInfo } from "../lib/site";

// A square card with YouTube's preview picture. The advice (`note` in subjects.js) shows only if there is some.
export default function VideoCard({ video: y }) {
  const { kind, cover } = videoInfo(y);
  const [broken, setBroken] = useState(false);
  const img = useRef(null);
  // The picture may have failed before React was listening.
  useEffect(() => { if (img.current?.complete && !img.current.naturalWidth) setBroken(true); }, []);
  const title = y.title || "Watch on YouTube";
  return (
    <li>
      <a className="video" href={y.url} target="_blank" rel="noopener">
        <span className="cover">
          {cover && !broken && <img ref={img} alt="" loading="lazy" referrerPolicy="no-referrer" src={cover} onError={() => setBroken(true)} />}
          <b>{kind}</b>
        </span>
        <strong>{y.unit ? `Unit ${y.unit}: ${title}` : title}</strong>
        {y.note && <small>{y.note}</small>}
      </a>
    </li>
  );
}

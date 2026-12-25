"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { branches, subjects, findRead } from "../lib/site";

// Visitor counts: https://dumpster.goatcounter.com. Searches are never sent, and visits on localhost aren't counted.
const count = (what) => window.goatcounter?.count?.(what); // does nothing if the script is blocked

// Google Analytics, only on the live site. #toggle-goatcounter turns this off too: GoatCounter remembers it as "skipgc".
const google = `(() => {
  try { if (localStorage.getItem("skipgc") === "t") return; } catch {}
  if (location.hostname !== "dumpsterdtu.online") return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date());
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtm.js?id=GTM-M87465FK";
  document.head.append(s);
})();`;

// The same names as before the move to Next.js, so the counts carry on. Unknown pages count as "/".
function countedPath(pathname, file) {
  const path = decodeURIComponent(pathname).replace(/\/$/, "");
  if (path === "/read") return findRead(file) ? `/read/${file}` : "/";
  const known = path === "/drop" || branches.some((b) => `/${b.slug}` === path)
    || subjects.some((s) => !s.closed && (path === `/${s.key}` || path === `/${s.key}/playlists`));
  return known ? path : "/";
}

function PageCounts({ ready }) {
  const path = countedPath(usePathname(), useSearchParams().get("file"));
  const first = useRef(true);
  useEffect(() => {
    if (!ready) return;
    // A moment later, so the page's own title is in place.
    const timer = setTimeout(() => {
      count(first.current ? { path } : { path, referrer: "" });
      first.current = false;
    }, 200);
    return () => clearTimeout(timer);
  }, [ready, path]);
}

export default function Analytics() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.("a[download], a.video");
      if (!a) return;
      const name = a.download || a.querySelector("strong").textContent;
      count({ event: true, path: `${a.download ? "download" : "youtube"}: ${name}`, title: document.title, referrer: "" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return (
    <>
      <Suspense><PageCounts ready={ready} /></Suspense>
      <Script src="https://gc.zgo.at/count.js" data-goatcounter="https://dumpster.goatcounter.com/count"
        data-goatcounter-settings='{"no_onload":true,"no_events":true}' onReady={() => setReady(true)} />
      <Script id="google-analytics" dangerouslySetInnerHTML={{ __html: google }} />
    </>
  );
}

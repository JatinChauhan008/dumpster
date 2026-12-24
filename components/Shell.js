"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { SITE, assetUrl } from "../lib/site";
import Results from "./Results";
import LiveCount from "./LiveCount";

// The part after the dot, like ".com", is shown in grey.
const [, siteName, siteEnding] = SITE.title.match(/^(.*?)(\.\w+)?$/);

function switchTheme() {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
}

// The header, footer and search. While there is something in the search box, results replace the page.
export default function Shell({ children }) {
  const [text, setText] = useState("");
  const query = text.trim();

  // Going to any page of the site, even the one already open, clears the search.
  useEffect(() => {
    const clear = () => setText("");
    const onClick = (e) => {
      const a = e.target.closest?.("a[href]");
      if (a && !a.target && !a.hasAttribute("download") && !e.ctrlKey && !e.metaKey && !e.shiftKey) clear();
    };
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", clear);
    return () => { document.removeEventListener("click", onClick); window.removeEventListener("popstate", clear); };
  }, []);

  return (
    <div className="page">
      <header>
        <Link className="brand" href="/"><img src={assetUrl("logo.png")} width={44} height={44} alt="" />{siteName}<span>{siteEnding}</span></Link>
        <input id="search" type="search" placeholder="Search subjects and files" aria-label="Search subjects and files" autoComplete="off"
          value={text} onChange={(e) => setText(e.target.value)} />
        <button id="theme" type="button" aria-label="Switch between light and dark" onClick={switchTheme}>
          <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" /></svg>
          <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" /></svg>
        </button>
        <Link className="pill solid" href="/drop/">Drop material</Link>
      </header>
      <main id="main" tabIndex={-1}>{query ? <Results query={query} /> : children}</main>
      <footer>
        <p>Made by students, for students. Not run by or affiliated with DTU. Visits are counted without cookies.</p>
        <LiveCount /><Link href="/stats/">Stats</Link>
      </footer>
    </div>
  );
}

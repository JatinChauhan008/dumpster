"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { subjects, isOpen, openLink } from "../lib/site";
import { useLive, LIVE_FROM } from "../lib/live";

// Needs "Allow adding visitor counts on your website" in GoatCounter's settings. The numbers can be four hours old.
const PERIODS = [["Past 7 days", "?start=week"], ["Past 30 days", "?start=month"], ["All time", ""]];
const open = subjects.filter(isOpen);

async function visits(path, period = "") {
  const res = await fetch(`https://dumpster.goatcounter.com/counter/${encodeURIComponent(path)}.json${period}`);
  if (!res.ok && res.status !== 404) throw new Error("Visit counts are unavailable"); // 404 is a page nobody has opened yet
  return Number((await res.json()).count.replace(/\D/g, ""));
}
const show = (n) => n.toLocaleString("en-IN");

export default function Stats() {
  const live = useLive();
  const [data, setData] = useState(); // undefined while loading, null if it failed
  useEffect(() => {
    let left = false;
    Promise.all([
      Promise.all(PERIODS.map(([, period]) => visits("TOTAL", period))),
      Promise.all(open.map(async (s) => ({ subject: s, n: await visits(`/${s.key}`) }))),
    ]).then(([totals, list]) => ({ totals, list: list.sort((a, b) => b.n - a.n) }), () => null)
      .then((d) => { if (!left) setData(d); });
    return () => { left = true; };
  }, []);
  const most = Math.max(1, ...(data?.list.map((x) => x.n) || []));

  return (
    <div className="stats">
      <section className="group">
        <h2>Right now</h2>
        <dl className="tiles">
          <div><dt>Studying now</dt><dd>{live === null ? "–" : live < LIVE_FROM ? `Under ${LIVE_FROM}` : show(live)}</dd></div>
        </dl>
      </section>
      <section className="group">
        <h2>Visits</h2>
        {data === null ? <p className="none">Visit counts can&apos;t be loaded right now. An ad blocker can also hide them.</p> : (
          <div>
            <dl className="tiles">
              {PERIODS.map(([name], i) => <div key={name}><dt>{name}</dt><dd>{data ? show(data.totals[i]) : "–"}</dd></div>)}
            </dl>
            <p className="none">Pages opened, downloads and playlist clicks, added together. Updated every few hours.</p>
          </div>
        )}
      </section>
      {data && (
        <section className="group">
          <h2>Most visited subjects</h2>
          <ol className="ranks">
            {data.list.map(({ subject: s, n }) => (
              <li key={s.key}>
                <Link href={openLink(s)}>{s.name}</Link><span>{show(n)}</span>
                <i style={{ width: `${(n / most) * 100}%` }} aria-hidden="true" />
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

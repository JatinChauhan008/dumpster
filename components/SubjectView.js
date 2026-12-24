import Link from "next/link";
import { only, whereIs, linkTo, playlistsLink, dropLink, assetUrl, sizeText } from "../lib/site";
import { FileRow, FileLink, ListOrNone } from "./rows";
import JumpButton from "./JumpButton";
import VideoCard from "./VideoCard";

function Frame({ subject: s, playlists, children }) {
  return (
    <>
      <Link className="back" href={only ? "/" : s.branch.href}>{only ? "← All subjects" : `← ${s.branch.name}`}</Link>
      <h1>{s.name} <span>{whereIs(s)}</span></h1>
      <nav className="tabs" aria-label="Files or playlists">
        <Link href={linkTo(s)} aria-current={playlists ? undefined : "page"}>Files</Link>
        <Link href={playlistsLink(s)} aria-current={playlists ? "page" : undefined}>Suggested playlists</Link>
      </nav>
      {children}
      <p className="empty">Have something to add? <Link href={dropLink(s)}>Drop material for this subject</Link></p>
    </>
  );
}

const sectionId = (g) => "section-" + g.group.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-");

export function SubjectFiles({ subject: s }) {
  return (
    <Frame subject={s}>
      <nav className="jump" aria-label="Sections">
        {s.groups.filter((g) => g.files.length).map((g) => <JumpButton key={g.group} target={sectionId(g)}>{g.group}<small>{g.files.length}</small></JumpButton>)}
      </nav>
      {s.groups.map((g) => (
        <section key={g.group} id={sectionId(g)} className="group">
          <h2>{g.group}</h2>
          {g.subs ? <PaperTable group={g} /> : <ListOrNone rows={g.files.map((f) => <FileRow key={f.path} file={f} />)} />}
        </section>
      ))}
    </Frame>
  );
}

// PYQs: a table with a row for each year and a column each for Endsems and Midsems.
// Papers that aren't in a year folder are listed below it.
function PaperTable({ group: g }) {
  const dated = g.files.filter((f) => f.sub && f.folder), loose = g.files.filter((f) => !f.sub || !f.folder);
  const years = [...new Set(dated.map((f) => f.folder))].sort((a, b) => b.localeCompare(a, undefined, { numeric: true })); // newest first
  if (!g.files.length) return <ListOrNone rows={[]} />;
  return (
    <div>
      {years.length > 0 && (
        <table className="papers">
          <thead><tr><th scope="col">Year</th>{g.subs.map(({ name }) => <th key={name} scope="col">{name.replace(/s$/, "")}</th>)}</tr></thead>
          <tbody>
            {years.map((y) => (
              <tr key={y}>
                <th scope="row">{y}</th>
                {g.subs.map(({ name }) => {
                  const papers = dated.filter((f) => f.folder === y && f.sub === name);
                  return <td key={name}>{papers.length ? papers.map((f) => <Paper key={f.path} file={f} alone={papers.length === 1} />) : <span className="none" aria-label="Not available">–</span>}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {loose.length > 0 && <>{years.length > 0 && <h3>Other papers</h3>}<ul>{loose.map((f) => <FileRow key={f.path} file={f} where={f.sub} />)}</ul></>}
    </div>
  );
}

// Just "Open" when the row and column already say what it is. Anything else, like solutions, shows its name.
function Paper({ file: f, alone }) {
  const name = f.name.replace(/\.\w+$/, "");
  const plain = alone && /(end|mid)[ -]?sem\w*[ -]*\d{4}$/i.test(name);
  return (
    <div className="paper">
      <FileLink file={f} aria-label={plain ? `Open ${name}` : undefined}>{plain ? "Open" : name}</FileLink>
      <small>{sizeText(f.size)}</small>
      <a className="get" href={assetUrl(f.path)} download={f.name} aria-label={`Download ${f.name}`} title="Download">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14" /></svg>
      </a>
    </div>
  );
}

// One grid of cards in unit order, then the tips.
export function SubjectPlaylists({ subject: s }) {
  const byUnit = (list) => [...list].sort((a, b) => (a.unit || 99) - (b.unit || 99));
  const videos = byUnit((s.youtube || []).filter((y) => /^https:\/\//.test(y.url || "")));
  const tips = byUnit(s.suggestions || []);
  return (
    <Frame subject={s} playlists>
      {videos.length ? <ul className="videos">{videos.map((y, i) => <VideoCard key={i} video={y} />)}</ul> : <p className="none">No playlists yet.</p>}
      {tips.length > 0 && (
        <section className="group">
          <h2>Suggestions from seniors</h2>
          <ul>{tips.map((t, i) => <li key={i} className="tip"><p>{t.unit ? `Unit ${t.unit}: ${t.text}` : t.text}</p>{t.by && <small>{t.by}</small>}</li>)}</ul>
        </section>
      )}
    </Frame>
  );
}

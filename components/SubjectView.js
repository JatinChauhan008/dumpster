import Link from "next/link";
import { only, whereIs, linkTo, playlistsLink, dropLink } from "../lib/site";
import { FileRow, ListOrNone } from "./rows";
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
          {g.subs ? <SplitFiles group={g} /> : <ListOrNone rows={g.files.map((f) => <FileRow key={f.path} file={f} />)} />}
        </section>
      ))}
    </Frame>
  );
}

// PYQs: Endsems and Midsems, each split by year if it has year folders.
// Files outside those folders still show.
function SplitFiles({ group: g }) {
  const rows = (sub, folder) => g.files.filter((f) => f.sub === sub && f.folder === folder).map((f) => <FileRow key={f.path} file={f} />);
  const loose = rows(undefined);
  return (
    <div>
      {g.subs.flatMap(({ name, folders }) => {
        const direct = rows(name);
        return [
          <h3 key={name}>{name}</h3>,
          (direct.length > 0 || !folders.length) && <ListOrNone key={name + " files"} rows={direct} />,
          ...folders.flatMap((y) => [<h4 key={`${name} ${y}`}>{y}</h4>, <ListOrNone key={`${name} ${y} files`} rows={rows(name, y)} />]),
        ];
      })}
      {loose.length > 0 && <><h3>Other</h3><ListOrNone rows={loose} /></>}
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

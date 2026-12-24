import Link from "next/link";
import { subjects, isOpen, openLink, whereIs, countText, canRead, readLink, assetUrl, sizeText } from "../lib/site";

export const LockIcon = () => <i className="lock" role="img" aria-label="Locked" title="Gathering resources" />;

// Locked subjects aren't links.
export function SubjectRow({ subject: s, showWhere }) {
  const open = isOpen(s);
  const inside = <><span>{s.name}</span><small>{showWhere ? whereIs(s) : s.closed ? "" : countText(s)}{!open && <LockIcon />}</small></>;
  return <li>{open ? <Link className="subject" href={openLink(s)}>{inside}</Link> : <div className="subject locked">{inside}</div>}</li>;
}

export function BranchTile({ branch: b }) {
  const list = subjects.filter((s) => s.branch === b);
  const n = list.length, open = list.some(isOpen);
  return (
    <li>
      <Link className={open ? "branch ready" : "branch"} href={b.href}>
        <strong>{b.code}{!open && <LockIcon />}</strong><span>{b.name}</span>
        <small>{n === 0 ? "Coming soon" : n === 1 ? "1 subject" : `${n} subjects`}</small>
      </Link>
    </li>
  );
}

// Opens in the reader if it can, otherwise in a new tab.
export const FileLink = ({ file: f, children, ...props }) => (canRead(f)
  ? <Link href={readLink(f)} prefetch={false} {...props}>{children}</Link>
  : <a href={assetUrl(f.path)} target="_blank" rel="noopener" {...props}>{children}</a>);

export function FileRow({ file: f, where }) {
  const url = assetUrl(f.path);
  const dot = f.name.lastIndexOf(".");
  const type = dot > 0 ? f.name.slice(dot + 1).toUpperCase() + ", " : "";
  const name = dot > 0 ? f.name.slice(0, dot) : f.name;
  return (
    <li className="file">
      <div>
        <FileLink file={f}>{name}</FileLink>
        <small>{type + sizeText(f.size) + (where ? ` · ${where}` : "")}</small>
      </div>
      <a className="download pill" href={url} download={f.name} aria-label={`Download ${f.name}`}>Download</a>
    </li>
  );
}

export const ListOrNone = ({ rows }) => (rows.length ? <ul>{rows}</ul> : <p className="none">Nothing here yet.</p>);

"use client";
import { useEffect } from "react";
import { SITE, branches, subjects, only, whereIs } from "../lib/site";
import { BranchTile, SubjectRow, FileRow } from "./rows";

export default function Results({ query }) {
  useEffect(() => {
    const before = document.title;
    document.title = `Search | ${SITE.title}`;
    return () => { if (document.title === `Search | ${SITE.title}`) document.title = before; };
  }, []);

  const words = query.toLowerCase().split(/\s+/);
  const hit = (text) => words.every((w) => text.toLowerCase().includes(w));
  const exact = (b) => b.code.toLowerCase() === query.toLowerCase();
  const found = only ? [] : branches.filter((b) => hit(`${b.code} ${b.name}`)).sort((a, b) => exact(b) - exact(a));
  const place = (s) => `${s.branch.code} ${s.branch.name} semester ${s.sem}`;
  const subs = subjects.filter((s) => hit(`${s.name} ${place(s)}`));
  const files = subjects.filter((s) => !s.closed).flatMap((s) => s.groups.flatMap((g) => g.files
    .filter((f) => hit(`${f.name} ${g.group} ${f.sub || ""} ${f.folder || ""} ${s.name} ${place(s)}`))
    .map((f) => <FileRow key={f.path} file={f} where={`${s.name}, ${whereIs(s)}${f.sub ? `, ${f.sub}` : ""}${f.folder ? ` ${f.folder}` : ""}`} />)));

  return (
    <>
      <h1 className="results">Results for <span>“{query}”</span></h1>
      {found.length > 0 && <section className="group"><h2>Branches</h2><div><ul className="branches">{found.map((b) => <BranchTile key={b.code} branch={b} />)}</ul></div></section>}
      {subs.length > 0 && <section className="group"><h2>Subjects</h2><ul>{subs.map((s) => <SubjectRow key={s.key} subject={s} showWhere />)}</ul></section>}
      {files.length > 0 && <section className="group"><h2>Files</h2><ul>{files}</ul></section>}
      {!found.length && !subs.length && !files.length && <p className="empty">{only ? "Nothing matches. Try a shorter word." : "Nothing matches. Try a shorter word, or browse by branch."}</p>}
    </>
  );
}

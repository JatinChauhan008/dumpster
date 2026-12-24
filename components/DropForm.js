"use client";
import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SITE, branches, subjects, only } from "../lib/site";

const SECTIONS = { syllabus: "Syllabus", notes: "Notes", "pyqs/endsems": "PYQs: Endsems", "pyqs/midsems": "PYQs: Midsems", assignments: "Assignments", books: "Books" };
// Keep the types and size limit in step with supabase.sql, which is what enforces them.
const TYPES = ["pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "txt", "jpg", "jpeg", "png", "zip"];
const MAX = 50 * 1024 * 1024;

async function upload(file, folder) {
  const dot = file.name.lastIndexOf(".");
  const ext = file.name.slice(dot + 1).toLowerCase();
  if (dot < 1 || !TYPES.includes(ext)) throw new Error("this file type isn't accepted");
  if (file.size > MAX) throw new Error("it is over 50 MB");
  const base = file.name.slice(0, dot).replace(/[^A-Za-z0-9 _.-]+/g, "_").slice(0, 100);
  const id = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, "0")).join("");
  const path = `${folder}/${id} ${base}.${ext}`.split("/").map(encodeURIComponent).join("/");
  const { url, key } = SITE.upload;
  const res = await fetch(`${url}/storage/v1/object/drops/${path}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/octet-stream" },
    body: file,
  });
  if (!res.ok) throw new Error("the upload was refused, please try again later");
}

export default function DropForm() {
  const asked = subjects.find((s) => s.key === useSearchParams().get("subject"));
  const [branch, setBranch] = useState(asked?.branch.code || only?.code || "");
  const [subject, setSubject] = useState(asked?.key || "");
  const [kind, setKind] = useState("notes");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState([]); // { text, failed }
  const input = useRef(null);
  const mine = subjects.filter((s) => s.branch.code === branch);

  async function submit(e) {
    e.preventDefault();
    const folder = `${subject}/${kind}`;
    const rows = [];
    const show = (i, row) => { rows[i] = row; setStatus([...rows]); };
    setBusy(true);
    setStatus([]);
    for (const [i, file] of [...input.current.files].entries()) {
      show(i, { text: `Uploading ${file.name}…` });
      try {
        await upload(file, folder);
        show(i, { text: `${file.name}: received, thank you.` });
      } catch (err) {
        show(i, { failed: true, text: `${file.name}: not uploaded, ${err instanceof TypeError ? "check your connection and try again" : err.message}.` });
      }
    }
    if (input.current) input.current.value = "";
    setBusy(false);
  }

  return (
    <form className="drop" onSubmit={submit}>
      {!only && (
        <>
          <label htmlFor="drop-branch">Branch</label>
          <select id="drop-branch" required value={branch} onChange={(e) => { setBranch(e.target.value); setSubject(""); }}>
            <option value="">Choose a branch</option>
            {branches.filter((b) => subjects.some((s) => s.branch === b)).map((b) => <option key={b.code} value={b.code}>{b.name} ({b.code})</option>)}
          </select>
        </>
      )}
      <label htmlFor="drop-subject">Subject</label>
      <select id="drop-subject" required value={subject} onChange={(e) => setSubject(e.target.value)}>
        <option value="">{branch ? "Choose a subject" : "Choose a branch first"}</option>
        {[...new Set(mine.map((s) => s.sem))].map((n) => (
          <optgroup key={n} label={`Semester ${n}`}>{mine.filter((s) => s.sem === n).map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}</optgroup>
        ))}
      </select>
      <label htmlFor="drop-kind">Section</label>
      <select id="drop-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
        {Object.entries(SECTIONS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
      <label htmlFor="drop-files">Files</label>
      <input id="drop-files" ref={input} type="file" multiple required accept={TYPES.map((t) => "." + t).join(",")} />
      <small>PDF, Word, PowerPoint, Excel, text, image or ZIP. Up to 50 MB each.</small>
      <button type="submit" disabled={busy}>Upload</button>
      <ul className="status" role="status">{status.map((r, i) => <li key={i} className={r.failed ? "failed" : undefined}>{r.text}</li>)}</ul>
    </form>
  );
}

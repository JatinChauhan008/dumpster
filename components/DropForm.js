"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { branches, subjects, only, sizeText } from "../lib/site";
import { RESOURCES, TYPES, uploadsOpen, problemWith, uploadFile } from "../lib/upload";

const DESCRIPTION_MAX = 500;
const sameFile = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
const count = (n) => `${n} file${n === 1 ? "" : "s"}`;

export default function DropForm() {
  const key = useSearchParams().get("subject"); // set by the link on a subject's page
  const asked = subjects.find((s) => s.key === key);
  const [branch, setBranch] = useState(asked?.branch.code || only?.code || "");
  const [sem, setSem] = useState(asked ? String(asked.sem) : "");
  const [subject, setSubject] = useState(asked?.key || "");
  const [resource, setResource] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([]); // { text, failed }
  const input = useRef(null);

  const inBranch = subjects.filter((s) => s.branch.code === branch);
  const semesters = [...new Set(inBranch.map((s) => s.sem))];
  const choices = inBranch.filter((s) => String(s.sem) === sem);

  // A file dropped beside the box would otherwise replace the page.
  useEffect(() => {
    const stop = (e) => { if (e.dataTransfer?.types.includes("Files")) e.preventDefault(); };
    window.addEventListener("dragover", stop);
    window.addEventListener("drop", stop);
    return () => { window.removeEventListener("dragover", stop); window.removeEventListener("drop", stop); };
  }, []);

  function add(list) {
    const next = [...files], refused = [];
    for (const file of list) {
      const problem = problemWith(file);
      if (problem) refused.push({ failed: true, text: `${file.name}: not added, ${problem}.` });
      else if (!next.some((f) => sameFile(f, file))) next.push(file);
    }
    setFiles(next);
    setMessages(refused);
  }

  async function submit(e) {
    e.preventDefault();
    if (!files.length) {
      setMessages([{ failed: true, text: "Choose at least one file first." }]);
      return input.current.focus();
    }
    if (!uploadsOpen) return setMessages([{ failed: true, text: "Uploads aren't open yet, so nothing was sent. Please check back soon." }]);
    setBusy(true);
    const done = [], left = [];
    for (const file of files) {
      setMessages([...done, { text: `Uploading ${file.name}…` }]);
      try {
        await uploadFile({ file, subject, resource, description: description.trim() });
        done.push({ text: `${file.name}: received.` });
      } catch (err) {
        left.push(file); // stays in the list, to try again
        done.push({ failed: true, text: `${file.name}: not uploaded, ${err instanceof TypeError ? "check your connection and try again" : err.message}.` });
      }
    }
    const sent = files.length - left.length;
    if (sent) done.push({ text: `Thank you! We'll review ${sent === 1 ? "it and add it" : "them and add them"} to the site.` });
    setMessages(done);
    setFiles(left);
    if (!left.length) setDescription("");
    setBusy(false);
  }

  return (
    <form className="drop" onSubmit={submit}>
      <fieldset disabled={busy}>
        <div className="drop-files">
          <label className={over ? "dropzone over" : "dropzone"}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); }}
            onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy) add(e.dataTransfer.files); }}>
            <input ref={input} type="file" multiple accept={TYPES.map((t) => "." + t).join(",")} aria-describedby="drop-types"
              onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></svg>
            <strong>{over ? "Let go to add" : "Drag files here"}</strong>
            <span className="pill">Browse files</span>
            <small id="drop-types">PDF, Word, PowerPoint, Excel, text, image or ZIP. Up to 50 MB each.</small>
          </label>
          {files.length > 0 && (
            <ul className="chosen" aria-label="Chosen files">
              {files.map((f) => (
                <li key={`${f.name} ${f.size} ${f.lastModified}`}>
                  <span>{f.name}</span><small>{sizeText(f.size)}</small>
                  <button type="button" aria-label={`Remove ${f.name}`} title="Remove" onClick={() => setFiles(files.filter((x) => x !== f))}>×</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="drop-details">
          {!only && (
            <label>Branch
              <select required value={branch} onChange={(e) => { setBranch(e.target.value); setSem(""); setSubject(""); }}>
                <option value="">Choose a branch</option>
                {branches.filter((b) => subjects.some((s) => s.branch === b)).map((b) => <option key={b.code} value={b.code}>{b.name} ({b.code})</option>)}
              </select>
            </label>
          )}
          <label>Semester
            <select required disabled={!branch} value={sem} onChange={(e) => { setSem(e.target.value); setSubject(""); }}>
              <option value="">Choose a semester</option>
              {semesters.map((n) => <option key={n} value={n}>Semester {n}</option>)}
            </select>
          </label>
          <label>Subject
            <select required disabled={!sem} value={subject} onChange={(e) => setSubject(e.target.value)}>
              <option value="">{sem ? "Choose a subject" : "Choose a semester first"}</option>
              {choices.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}
            </select>
          </label>
          <fieldset className="kinds">
            <legend>Resource</legend>
            {RESOURCES.map((r) => (
              <label key={r.folder}><input type="radio" name="resource" required value={r.folder} checked={resource === r.folder} onChange={() => setResource(r.folder)} /><span>{r.name}</span></label>
            ))}
          </fieldset>
          <label><span>Description <small>(optional)</small></span>
            <textarea rows={3} maxLength={DESCRIPTION_MAX} value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="For example: Unit 3 handwritten notes, 2025" />
          </label>
          <button type="submit" className="pill solid">{busy ? "Uploading…" : files.length ? `Upload ${count(files.length)}` : "Upload"}</button>
        </div>
      </fieldset>
      <ul className="status" role="status">{messages.map((m, i) => <li key={i} className={m.failed ? "failed" : undefined}>{m.text}</li>)}</ul>
    </form>
  );
}

const main = document.getElementById("main");
const search = document.getElementById("search");
document.getElementById("brand").textContent = SITE.title;

// Small DOM helper. Text always goes in as text, never as HTML.
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in node ? (node[k] = v) : node.setAttribute(k, v);
  node.append(...children);
  return node;
}

const subjects = SITE.semesters.flatMap((sem) => sem.subjects.map((s) => {
  const key = `sem-${sem.number}/${s.folder}`;
  const groups = FILES[key] || [];
  return { ...s, key, sem: sem.number, groups, count: groups.reduce((n, g) => n + g.files.length, 0) };
}));

const linkTo = (s) => "#/" + s.key.split("/").map(encodeURIComponent).join("/");
const countText = (n) => (n === 0 ? "No files yet" : n === 1 ? "1 file" : `${n} files`);
const sizeText = (b) => (b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`);

function subjectRow(s, showSem) {
  return el("li", {}, el("a", { className: "subject", href: linkTo(s) },
    el("span", {}, s.name),
    el("small", {}, showSem ? `Semester ${s.sem}` : countText(s.count))));
}

function fileRow(f, where) {
  const url = f.path.split("/").map(encodeURIComponent).join("/");
  const dot = f.name.lastIndexOf(".");
  const type = dot > 0 ? f.name.slice(dot + 1).toUpperCase() + ", " : "";
  return el("li", { className: "file" },
    el("div", {},
      el("a", { href: url, target: "_blank", rel: "noopener" }, dot > 0 ? f.name.slice(0, dot) : f.name),
      el("small", {}, type + sizeText(f.size) + (where ? ` · ${where}` : ""))),
    el("a", { className: "download", href: url, download: f.name, ariaLabel: `Download ${f.name}` }, "Download"));
}

function home() {
  document.title = SITE.title;
  main.replaceChildren(
    el("h1", {}, "Pick your semester. Download what you need."),
    el("p", { className: "lead" }, SITE.tagline),
    el("div", { className: "semesters" }, ...SITE.semesters.map((sem) =>
      el("section", { className: `sem s${sem.number}` },
        el("h2", {}, `Semester ${sem.number}`),
        el("ul", {}, ...subjects.filter((s) => s.sem === sem.number).map((s) => subjectRow(s)))))));
}

function subjectPage(s) {
  document.title = `${s.name} | ${SITE.title}`;
  main.replaceChildren(
    el("a", { className: "back", href: "#/" }, "← All semesters"),
    el("div", { className: `subject-head s${s.sem}` },
      el("p", {}, `Semester ${s.sem}`), el("h1", {}, s.name)),
    ...s.groups.map((g) => section(g.group, g.files.map((f) => fileRow(f)))),
    section("YouTube playlists", (s.youtube || []).filter((y) => /^https:\/\//.test(y.url || "")).map((y) =>
      el("li", { className: "file" }, el("div", {},
        el("a", { href: y.url, target: "_blank", rel: "noopener" }, y.title || y.url))))),
    section("Suggestions from seniors", (s.suggestions || []).map((t) =>
      el("li", { className: "tip" }, el("p", {}, t.text), ...(t.by ? [el("small", {}, t.by)] : [])))),
    el("p", { className: "empty" }, "Have something to add? ",
      el("a", { href: linkTo(s).replace("#/", "#/drop/") }, "Drop material for this subject")));
}

function section(title, rows) {
  return el("section", { className: "group" }, el("h2", {}, title),
    rows.length ? el("ul", {}, ...rows) : el("p", { className: "none" }, "Nothing here yet."));
}

const DROP_SECTIONS = { syllabus: "Syllabus", notes: "Notes", pyqs: "PYQs", assignments: "Assignments", books: "Books" };
// Keep the types and size limit in step with supabase.sql, which is what enforces them.
const DROP_TYPES = ["pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "txt", "jpg", "jpeg", "png", "zip"];
const DROP_MAX = 50 * 1024 * 1024;

async function upload(file, folder) {
  const dot = file.name.lastIndexOf(".");
  const ext = file.name.slice(dot + 1).toLowerCase();
  if (dot < 1 || !DROP_TYPES.includes(ext)) throw new Error("this file type isn't accepted");
  if (file.size > DROP_MAX) throw new Error("it is over 50 MB");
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

function dropPage(selectedKey) {
  document.title = `Drop material | ${SITE.title}`;
  main.replaceChildren(el("h1", {}, "Drop material"));
  if (!SITE.upload?.url || !SITE.upload?.key)
    return main.append(el("p", { className: "lead" }, "Uploads aren't open yet. Please check back soon."));

  const subject = el("select", { id: "drop-subject", required: true }, el("option", { value: "" }, "Choose a subject"),
    ...SITE.semesters.map((sem) => el("optgroup", { label: `Semester ${sem.number}` },
      ...subjects.filter((s) => s.sem === sem.number).map((s) => el("option", { value: s.key }, s.name)))));
  subject.value = selectedKey || "";
  const kind = el("select", { id: "drop-kind" }, ...Object.entries(DROP_SECTIONS).map(([v, t]) => el("option", { value: v }, t)));
  kind.value = "notes";
  const input = el("input", { id: "drop-files", type: "file", multiple: true, required: true, accept: DROP_TYPES.map((t) => "." + t).join(",") });
  const button = el("button", { type: "submit" }, "Upload");
  const status = el("ul", { className: "status", role: "status" });
  const form = el("form", { className: "drop" },
    el("label", { htmlFor: "drop-subject" }, "Subject"), subject,
    el("label", { htmlFor: "drop-kind" }, "Section"), kind,
    el("label", { htmlFor: "drop-files" }, "Files"), input,
    el("small", {}, "PDF, Word, PowerPoint, Excel, text, image or ZIP. Up to 50 MB each."),
    button, status);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const files = [...input.files];
    const folder = `${subject.value}/${kind.value}`;
    button.disabled = true;
    status.replaceChildren();
    for (const file of files) {
      const row = el("li", {}, `Uploading ${file.name}…`);
      status.append(row);
      try {
        await upload(file, folder);
        row.textContent = `${file.name}: received, thank you.`;
      } catch (err) {
        row.className = "failed";
        row.textContent = `${file.name}: not uploaded, ${err instanceof TypeError ? "check your connection and try again" : err.message}.`;
      }
    }
    input.value = "";
    button.disabled = false;
  });
  main.append(el("p", { className: "lead" }, "Share notes, papers or anything useful. No login needed. Files are checked before they appear on the site."), form);
}

function results(query) {
  document.title = `Search | ${SITE.title}`;
  const words = query.toLowerCase().split(/\s+/);
  const hit = (text) => words.every((w) => text.toLowerCase().includes(w));
  const subs = subjects.filter((s) => hit(`${s.name} semester ${s.sem}`));
  const files = subjects.flatMap((s) => s.groups.flatMap((g) => g.files
    .filter((f) => hit(`${f.name} ${g.group} ${s.name} semester ${s.sem}`))
    .map((f) => fileRow(f, `${s.name}, semester ${s.sem}`))));
  main.replaceChildren(el("h1", {}, `Results for “${query}”`));
  if (subs.length) main.append(el("section", { className: "group" }, el("h2", {}, "Subjects"), el("ul", {}, ...subs.map((s) => subjectRow(s, true)))));
  if (files.length) main.append(el("section", { className: "group" }, el("h2", {}, "Files"), el("ul", {}, ...files)));
  if (!subs.length && !files.length) main.append(el("p", { className: "empty" }, "Nothing matches. Try a shorter word, or browse by semester."));
}

function render() {
  const query = search.value.trim();
  if (query) return results(query);
  if (/^#\/drop(\/|$)/.test(location.hash))
    return dropPage(subjects.find((s) => linkTo(s).replace("#/", "#/drop/") === location.hash)?.key);
  const subject = subjects.find((s) => linkTo(s) === location.hash);
  subject ? subjectPage(subject) : home();
}

search.addEventListener("input", render);
window.addEventListener("hashchange", () => { search.value = ""; render(); scrollTo(0, 0); main.focus({ preventScroll: true }); });
// Clicking a link to the page you're already on fires no hashchange, so clear the search here.
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#/"]');
  if (a && search.value) { search.value = ""; render(); }
});
render();

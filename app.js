const main = document.getElementById("main");
const search = document.getElementById("search");
// The part after the dot, like ".com", is shown in grey.
const [, siteName, siteEnding] = SITE.title.match(/^(.*?)(\.\w+)?$/);
document.getElementById("brand").append(
  Object.assign(new Image(28, 28), { src: "icon.svg", alt: "" }), siteName,
  Object.assign(document.createElement("span"), { textContent: siteEnding || "" }));

// Small DOM helper. Text always goes in as text, never as HTML.
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in node ? (node[k] = v) : node.setAttribute(k, v);
  node.append(...children);
  return node;
}

const branches = SITE.branches.map((b) => ({ ...b, href: "#/" + b.code.toLowerCase(), semesters: Object.keys(b.semesters).map(Number) }));
const subjects = SITE.branches.flatMap((b, i) => Object.entries(b.semesters).flatMap(([sem, list]) => list.map((s) => {
  const key = `${b.code.toLowerCase()}/sem-${sem}/${s.folder}`;
  const groups = FILES[key] || [];
  return { ...s, key, sem: Number(sem), closed: (b.locked || []).includes(Number(sem)), branch: branches[i], groups, count: groups.reduce((n, g) => n + g.files.length, 0) };
})));

// With a single branch, its semesters are the home page and there is no list of branches.
const only = branches.length === 1 ? branches[0] : null;

const whereIs = (s) => (only ? `Semester ${s.sem}` : `${s.branch.code}, semester ${s.sem}`);
const linkTo = (s) => "#/" + s.key.split("/").map(encodeURIComponent).join("/");
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
// Files if there are any, otherwise playlists and videos. The same link in several units counts once.
function countText(s) {
  if (s.count) return plural(s.count, "file");
  const links = [...new Set((s.youtube || []).map((y) => y.url))];
  const lists = links.filter((u) => /[?&]list=/.test(u)).length, videos = links.length - lists;
  return [...(lists ? [plural(lists, "playlist")] : []), ...(videos ? [plural(videos, "video")] : [])].join(", ") || "No files yet";
}
const sizeText = (b) => (b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`);

// A subject is unlocked once it has a file, a playlist or a suggestion, unless its semester is in `locked` in subjects.js.
// A semester or branch is unlocked once any of its subjects is.
const isOpen = (s) => !s.closed && (s.count > 0 || (s.youtube || []).length > 0 || (s.suggestions || []).length > 0);
const lockIcon = () => el("i", { className: "lock", role: "img", "aria-label": "Locked", title: "Gathering resources" });

// Locked subjects aren't links.
function subjectRow(s, showWhere) {
  const open = isOpen(s);
  return el("li", {}, el(open ? "a" : "div", open ? { className: "subject", href: openLink(s) } : { className: "subject locked" },
    el("span", {}, s.name),
    el("small", {}, showWhere ? whereIs(s) : s.closed ? "" : countText(s), ...(open ? [] : [lockIcon()]))));
}

const fileUrl = (p) => p.split("/").map(encodeURIComponent).join("/");
// PDFs open in the reader (reader.js), and so do PowerPoints that have a PDF copy in previews/.
// Browsers don't let the reader work when index.html is opened straight from a folder, so files open in a tab there.
const canRead = (f) => location.protocol !== "file:" && Boolean(f.view || /\.pdf$/i.test(f.name));
const readLink = (f) => "#/read/" + fileUrl(f.path.replace(/^materials\//, ""));

function fileRow(f, where) {
  const url = fileUrl(f.path);
  const dot = f.name.lastIndexOf(".");
  const type = dot > 0 ? f.name.slice(dot + 1).toUpperCase() + ", " : "";
  return el("li", { className: "file" },
    el("div", {},
      el("a", canRead(f) ? { href: readLink(f) } : { href: url, target: "_blank", rel: "noopener" }, dot > 0 ? f.name.slice(0, dot) : f.name),
      el("small", {}, type + sizeText(f.size) + (where ? ` · ${where}` : ""))),
    el("a", { className: "download pill", href: url, download: f.name, ariaLabel: `Download ${f.name}` }, "Download"));
}

function home() {
  if (only) return branchPage(only);
  document.title = SITE.title;
  main.replaceChildren(
    el("div", { className: "intro" },
      el("h1", {}, "Study material ", el("span", {}, "for every branch")),
      el("p", { className: "lead" }, SITE.tagline)),
    el("ul", { className: "branches" }, ...branches.map(branchTile)));
}

function branchTile(b) {
  const list = subjects.filter((s) => s.branch === b);
  const n = list.length, open = list.some(isOpen);
  return el("li", {}, el("a", { className: open ? "branch ready" : "branch", href: b.href },
    el("strong", {}, b.code, ...(open ? [] : [lockIcon()])), el("span", {}, b.name),
    el("small", {}, n === 0 ? "Coming soon" : n === 1 ? "1 subject" : `${n} subjects`)));
}

function branchPage(b) {
  document.title = only ? SITE.title : `${b.name} | ${SITE.title}`;
  main.replaceChildren(
    ...(only ? [el("div", { className: "intro" },
      el("h1", {}, "Study material ", el("span", {}, `for ${b.name}`)),
      el("p", { className: "lead" }, SITE.tagline))]
    : [el("a", { className: "back", href: "#/" }, "← All branches"),
      el("h1", {}, b.name + " ", el("span", {}, b.code))]),
    el("div", { className: "semesters" }, ...b.semesters.map((n) => {
      const list = subjects.filter((s) => s.branch === b && s.sem === n);
      const open = list.some(isOpen);
      return el("section", { className: `sem s${(n - 1) % 4 + 1}${open ? "" : " bare"}` },
        el("h2", {}, `Semester ${n}`, ...(open ? [] : [lockIcon()])),
        ...(open ? [] : [el("p", { className: "soon" }, "We're gathering resources for this semester. Check back soon.")]),
        ...(list.length ? [el("ul", {}, ...list.map((s) => subjectRow(s)))] : []));
    })));
}

const withUnit = (x, text) => (x.unit ? `Unit ${x.unit}: ${text}` : text);
// A square card with YouTube's preview picture. The advice (`note` in subjects.js) shows only if there is some.
function videoCard(y) {
  const url = new URL(y.url), list = url.searchParams.get("list");
  const id = list ? COVERS[list] : url.searchParams.get("v") || (url.hostname === "youtu.be" ? url.pathname.slice(1) : "");
  const cover = el("span", { className: "cover" }, el("b", {}, list ? "Playlist" : "Video"));
  if (id) cover.prepend(el("img", { alt: "", loading: "lazy", referrerPolicy: "no-referrer", onerror() { this.remove(); }, src: `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg` }));
  return el("li", {}, el("a", { className: "video", href: y.url, target: "_blank", rel: "noopener" },
    cover, el("strong", {}, withUnit(y, y.title || "Watch on YouTube")), ...(y.note ? [el("small", {}, y.note)] : [])));
}
const tipRow = (t) => el("li", { className: "tip" }, el("p", {}, withUnit(t, t.text)), ...(t.by ? [el("small", {}, t.by)] : []));

const playlistsLink = (s) => linkTo(s) + "/playlists";
// Subjects that only have playlists so far open on that tab.
const openLink = (s) => (!s.count && isOpen(s) ? playlistsLink(s) : linkTo(s));

function subjectPage(s, showPlaylists) {
  const jump = el("nav", { className: "jump", ariaLabel: "Sections" });
  const tab = (text, href, on) => el("a", { href, ...(on && { "aria-current": "page" }) }, text);
  document.title = `${s.name} | ${SITE.title}`;
  main.replaceChildren(
    el("a", { className: "back", href: only ? "#/" : s.branch.href }, only ? "← All subjects" : `← ${s.branch.name}`),
    el("h1", {}, s.name + " ", el("span", {}, whereIs(s))),
    el("nav", { className: "tabs", ariaLabel: "Files or playlists" },
      tab("Files", linkTo(s), !showPlaylists), tab("Suggested playlists", playlistsLink(s), showPlaylists)),
    ...(showPlaylists ? [] : [jump]),
    ...(showPlaylists ? playlistSections(s) : s.groups.map((g) => (g.subs ? splitSection(g) : section(g.group, g.files.map((f) => fileRow(f)))))),
    el("p", { className: "empty" }, "Have something to add? ",
      el("a", { href: linkTo(s).replace("#/", "#/drop/") }, "Drop material for this subject")));
  // Buttons, not links: the address after # already says which page this is.
  for (const g of main.querySelectorAll(".group")) {
    const n = g.querySelectorAll("li").length;
    if (n) jump.append(el("button", { type: "button", className: "pill", onclick: () => g.scrollIntoView() },
      g.querySelector("h2").textContent, el("small", {}, String(n))));
  }
}

// One grid of cards in unit order, then the tips.
function playlistSections(s) {
  const byUnit = (list) => [...list].sort((a, b) => (a.unit || 99) - (b.unit || 99));
  const videos = byUnit((s.youtube || []).filter((y) => /^https:\/\//.test(y.url || "")));
  const tips = byUnit(s.suggestions || []);
  return [
    videos.length ? el("ul", { className: "videos" }, ...videos.map(videoCard)) : el("p", { className: "none" }, "No playlists yet."),
    ...(tips.length ? [section("Suggestions from seniors", tips.map(tipRow))] : []),
  ];
}

// PYQs: Endsems and Midsems, each split by year if it has year folders.
// Files outside those folders still show.
function splitSection(g) {
  const rows = (sub, folder) => g.files.filter((f) => f.sub === sub && f.folder === folder).map((f) => fileRow(f));
  const loose = rows(undefined);
  return el("section", { className: "group" }, el("h2", {}, g.group), el("div", {},
    ...g.subs.flatMap(({ name, folders }) => {
      const direct = rows(name);
      return [el("h3", {}, name),
        ...(direct.length || !folders.length ? [listOrNone(direct)] : []),
        ...folders.flatMap((y) => [el("h4", {}, y), listOrNone(rows(name, y))])];
    }),
    ...(loose.length ? [el("h3", {}, "Other"), listOrNone(loose)] : [])));
}

function listOrNone(rows) {
  return rows.length ? el("ul", {}, ...rows) : el("p", { className: "none" }, "Nothing here yet.");
}

function section(title, rows) {
  return el("section", { className: "group" }, el("h2", {}, title), listOrNone(rows));
}

const DROP_SECTIONS = { syllabus: "Syllabus", notes: "Notes", "pyqs/endsems": "PYQs: Endsems", "pyqs/midsems": "PYQs: Midsems", assignments: "Assignments", books: "Books" };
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

  const open = branches.filter((b) => subjects.some((s) => s.branch === b));
  const branch = el("select", { id: "drop-branch", required: true }, el("option", { value: "" }, "Choose a branch"),
    ...open.map((b) => el("option", { value: b.code }, `${b.name} (${b.code})`)));
  const subject = el("select", { id: "drop-subject", required: true });
  const fillSubjects = () => {
    const mine = subjects.filter((s) => s.branch.code === branch.value);
    subject.replaceChildren(el("option", { value: "" }, branch.value ? "Choose a subject" : "Choose a branch first"),
      ...[...new Set(mine.map((s) => s.sem))].map((n) => el("optgroup", { label: `Semester ${n}` },
        ...mine.filter((s) => s.sem === n).map((s) => el("option", { value: s.key }, s.name)))));
  };
  branch.addEventListener("change", fillSubjects);
  branch.value = subjects.find((s) => s.key === selectedKey)?.branch.code || only?.code || "";
  fillSubjects();
  subject.value = selectedKey || "";
  const kind = el("select", { id: "drop-kind" }, ...Object.entries(DROP_SECTIONS).map(([v, t]) => el("option", { value: v }, t)));
  kind.value = "notes";
  const input = el("input", { id: "drop-files", type: "file", multiple: true, required: true, accept: DROP_TYPES.map((t) => "." + t).join(",") });
  const button = el("button", { type: "submit" }, "Upload");
  const status = el("ul", { className: "status", role: "status" });
  const form = el("form", { className: "drop" },
    ...(only ? [] : [el("label", { htmlFor: "drop-branch" }, "Branch"), branch]),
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
  const exact = (b) => b.code.toLowerCase() === query.toLowerCase();
  const found = only ? [] : branches.filter((b) => hit(`${b.code} ${b.name}`)).sort((a, b) => exact(b) - exact(a));
  const place = (s) => `${s.branch.code} ${s.branch.name} semester ${s.sem}`;
  const subs = subjects.filter((s) => hit(`${s.name} ${place(s)}`));
  const files = subjects.filter((s) => !s.closed).flatMap((s) => s.groups.flatMap((g) => g.files
    .filter((f) => hit(`${f.name} ${g.group} ${f.sub || ""} ${f.folder || ""} ${s.name} ${place(s)}`))
    .map((f) => fileRow(f, `${s.name}, ${whereIs(s)}${f.sub ? `, ${f.sub}` : ""}${f.folder ? ` ${f.folder}` : ""}`))));
  main.replaceChildren(el("h1", { className: "results" }, "Results for ", el("span", {}, `“${query}”`)));
  if (found.length) main.append(el("section", { className: "group" }, el("h2", {}, "Branches"), el("div", {}, el("ul", { className: "branches" }, ...found.map(branchTile)))));
  if (subs.length) main.append(el("section", { className: "group" }, el("h2", {}, "Subjects"), el("ul", {}, ...subs.map((s) => subjectRow(s, true)))));
  if (files.length) main.append(el("section", { className: "group" }, el("h2", {}, "Files"), el("ul", {}, ...files)));
  if (!found.length && !subs.length && !files.length) main.append(el("p", { className: "empty" }, only ? "Nothing matches. Try a shorter word." : "Nothing matches. Try a shorter word, or browse by branch."));
}

// The file a #/read/ address points to, and its subject.
function findRead(hash) {
  let path;
  try { path = "materials/" + decodeURIComponent(hash.slice("#/read/".length)); } catch { return; }
  for (const subject of subjects.filter((s) => !s.closed))
    for (const g of subject.groups) {
      const file = g.files.find((f) => f.path === path && canRead(f));
      if (file) return { file, subject };
    }
}

function render() {
  // Links from when the site only covered Software Engineering.
  if (/^#\/(drop\/)?sem-/.test(location.hash)) history.replaceState(null, "", location.hash.replace("sem-", "se/sem-"));
  const query = search.value.trim();
  const reading = !query && location.hash.startsWith("#/read/") && findRead(location.hash);
  closeReader(Boolean(reading));
  if (query) return results(query);
  if (reading) return readerPage(reading);
  if (/^#\/drop(\/|$)/.test(location.hash))
    return dropPage(subjects.find((s) => linkTo(s).replace("#/", "#/drop/") === location.hash)?.key);
  const subject = subjects.find((s) => !s.closed && (linkTo(s) === location.hash || playlistsLink(s) === location.hash));
  const branch = branches.find((b) => b.href === location.hash.toLowerCase());
  subject ? subjectPage(subject, playlistsLink(subject) === location.hash) : branch ? branchPage(branch) : home();
}

// Visitor counts (GoatCounter, loaded at the end of index.html). Searches are never sent.
// Its script counts the first page itself, using the path below. Visits on localhost aren't counted.
function pagePath() {
  const hash = location.hash;
  if (hash.startsWith("#/drop")) return "/drop";
  const known = hash.startsWith("#/read/") ? findRead(hash)
    : subjects.some((s) => !s.closed && (linkTo(s) === hash || playlistsLink(s) === hash)) || (!only && branches.some((b) => b.href === hash));
  return known ? decodeURIComponent(hash.slice(1)) : "/";
}
window.goatcounter = { path: pagePath, no_events: true };
const count = (what) => window.goatcounter.count?.(what); // does nothing if the script is blocked
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[download], a.video");
  if (!a) return;
  const name = a.download || a.querySelector("strong").textContent;
  count({ event: true, path: `${a.download ? "download" : "youtube"}: ${name}`, title: document.title, referrer: "" });
});

document.getElementById("theme").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
});
search.addEventListener("input", render);
window.addEventListener("hashchange", () => { search.value = ""; render(); scrollTo(0, 0); main.focus({ preventScroll: true }); count({ path: pagePath(), referrer: "" }); });
// Clicking a link to the page you're already on fires no hashchange, so clear the search here.
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#/"]');
  if (a && search.value) { search.value = ""; render(); }
});
render();

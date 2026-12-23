// Scans materials/ and writes files.js, the list of downloads the site shows.
// Also updates the version numbers in index.html, so visitors get the latest files.
// Run after any change to materials/, subjects.js, or the site's code:  node build.js
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = __dirname;
const MATERIALS = path.join(ROOT, "materials");
const PREVIEWS = path.join(ROOT, "previews"); // PDF copies of PowerPoints, made by previews.ps1
const CATEGORIES = { syllabus: "Syllabus", notes: "Notes", pyqs: "PYQs", assignments: "Assignments", books: "Books" };
const PYQ_FOLDERS = { endsems: "Endsems", midsems: "Midsems" };

const SITE = new Function(fs.readFileSync(path.join(ROOT, "subjects.js"), "utf8") + "\nreturn SITE;")();
const list = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .filter((e) => !e.name.startsWith(".") && !e.name.startsWith("~$") && !/^(thumbs\.db|desktop\.ini)$/i.test(e.name));

function walk(dir) {
  return list(dir).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.isFile() ? [full] : [];
  });
}

fs.mkdirSync(MATERIALS, { recursive: true });
const output = {};
const known = new Set();
let total = 0;

for (const branch of SITE.branches) {
  for (const [number, subject] of Object.entries(branch.semesters).flatMap(([n, list]) => list.map((s) => [n, s]))) {
    const key = `${branch.code.toLowerCase()}/sem-${number}/${subject.folder}`;
    if (known.has(key)) throw new Error(`Two subjects share the folder ${key}. Give each its own folder in subjects.js.`);
    known.add(key);
    const dir = path.join(MATERIALS, key);
    for (const c of [...Object.keys(CATEGORIES), ...Object.keys(PYQ_FOLDERS).map((p) => `pyqs/${p}`)]) fs.mkdirSync(path.join(dir, c), { recursive: true });

    for (const y of subject.youtube || [])
      if (!/^https:\/\//.test(y.url || "")) console.warn(`Warning: a playlist for ${subject.name} needs a url starting with https://, so it won't show.`);

    const groups = Object.fromEntries(Object.values(CATEGORIES).map((c) => [c, []])); // empty sections still show
    for (const file of walk(dir)) {
      const parts = path.relative(dir, file).split(path.sep);
      const group = parts.length === 1 ? "Other" : CATEGORIES[parts[0].toLowerCase()] || parts[0];
      const sub = group === CATEGORIES.pyqs && parts.length > 2 ? PYQ_FOLDERS[parts[1].toLowerCase()] : undefined;
      const folder = sub && parts.length > 3 ? parts[2] : undefined; // e.g. a year
      const size = fs.statSync(file).size;
      const rel = path.relative(ROOT, file).split(path.sep).join("/");
      if (size > 100 * 1024 * 1024) console.warn(`Warning: ${rel} is over 100 MB, which GitHub will reject.`);
      const preview = path.join(PREVIEWS, path.relative(MATERIALS, file) + ".pdf");
      const view = fs.existsSync(preview) && path.relative(ROOT, preview).split(path.sep).join("/");
      if (!view && /\.pptx?$/i.test(file)) console.warn(`Warning: ${rel} can't be read on the site yet. Run previews.ps1, then this again.`);
      (groups[group] ||= []).push({ name: path.basename(file), path: rel, size, ...(view && { view }), ...(sub && { sub }), ...(folder && { folder }) });
      total++;
    }
    const order = [...Object.values(CATEGORIES)];
    const rank = (g) => (g === "Other" ? 99 : order.includes(g) ? order.indexOf(g) : 50);
    output[key] = Object.keys(groups)
      .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
      .map((g) => ({
        group: g,
        ...(g === CATEGORIES.pyqs && {
          subs: Object.entries(PYQ_FOLDERS).map(([p, name]) => ({
            name,
            folders: list(path.join(dir, "pyqs", p)).filter((e) => e.isDirectory()).map((e) => e.name)
              .sort((a, b) => b.localeCompare(a, undefined, { numeric: true })), // newest year first
          })),
        }),
        files: groups[g].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })),
      }));
  }
}

for (const file of walk(MATERIALS)) {
  const rel = path.relative(MATERIALS, file).split(path.sep);
  if (rel.length < 4 || !known.has(rel.slice(0, 3).join("/")))
    console.warn(`Warning: materials/${rel.join("/")} isn't in the folder of any subject in subjects.js, so it won't show.`);
}

for (const file of fs.existsSync(PREVIEWS) ? walk(PREVIEWS) : [])
  if (!fs.existsSync(path.join(MATERIALS, path.relative(PREVIEWS, file).replace(/\.pdf$/i, ""))))
    console.warn(`Warning: ${path.relative(ROOT, file)} has no matching file in materials/ any more. Delete it.`);

// Each playlist's preview picture is that of its first video. YouTube is only asked about playlists not looked up before.
async function findCovers() {
  const FILES_JS = path.join(ROOT, "files.js");
  const known = fs.existsSync(FILES_JS) ? new Function(fs.readFileSync(FILES_JS, "utf8") + "\nreturn typeof COVERS === 'undefined' ? {} : COVERS;")() : {};
  const urls = SITE.branches.flatMap((b) => Object.values(b.semesters).flat()).flatMap((s) => s.youtube || []).map((y) => y.url);
  const ids = [...new Set(urls.map((u) => /[?&]list=([\w-]+)/.exec(u || "")?.[1]).filter(Boolean))].sort();
  const found = await Promise.all(ids.map(async (id) => {
    if (known[id]) return [id, known[id]];
    try {
      const page = encodeURIComponent("https://www.youtube.com/playlist?list=" + id);
      const res = await fetch("https://www.youtube.com/oembed?format=json&url=" + page, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`YouTube answered ${res.status}`);
      return [id, /\/vi\/([\w-]{11})\//.exec((await res.json()).thumbnail_url)[1]];
    } catch (err) {
      console.warn(`Warning: no preview picture for playlist ${id} (${err.message}). Check the link, then run this again.`);
    }
  }));
  return Object.fromEntries(found.filter(Boolean));
}

async function finish() {
  fs.writeFileSync(path.join(ROOT, "files.js"), `// Generated by build.js. Do not edit by hand.\nconst COVERS = ${JSON.stringify(await findCovers(), null, 1)};\nconst FILES = ${JSON.stringify(output, null, 1)};\n`);
  // Put a version made from each file's contents in index.html, so browsers fetch a file again when it changes.
  const INDEX = path.join(ROOT, "index.html");
  const html = fs.readFileSync(INDEX, "utf8");
  const versioned = html.replace(/(src|href)="([\w-]+\.(?:js|css))(?:\?v=\w+)?"/g, (_, attr, name) => {
    const text = fs.readFileSync(path.join(ROOT, name), "utf8").replace(/\r\n/g, "\n");
    return `${attr}="${name}?v=${crypto.createHash("sha256").update(text).digest("hex").slice(0, 8)}"`;
  });
  if (versioned !== html) fs.writeFileSync(INDEX, versioned);

  console.log(`Done. ${known.size} subjects, ${total} file${total === 1 ? "" : "s"}.`);
}
finish();

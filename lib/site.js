import { SITE } from "../subjects.js";
import data from "../data/files.json";

export { SITE };
const { covers, files } = data;

export const BASE = process.env.NEXT_PUBLIC_BASE_PATH;
const encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");
// For anything in public/. Pages use next/link, which adds the base path itself.
export const assetUrl = (p) => `${BASE}/${encodePath(p)}`;

export const branches = SITE.branches.map((b) => ({
  code: b.code, name: b.name, slug: b.code.toLowerCase(), href: `/${b.code.toLowerCase()}/`, semesters: Object.keys(b.semesters).map(Number),
}));

export const subjects = SITE.branches.flatMap((b, i) => Object.entries(b.semesters).flatMap(([sem, list]) => list.map((s) => {
  const key = `${b.code.toLowerCase()}/sem-${sem}/${s.folder}`;
  const groups = files[key] || [];
  return { ...s, key, sem: Number(sem), closed: (b.locked || []).includes(Number(sem)), branch: branches[i], groups, count: groups.reduce((n, g) => n + g.files.length, 0) };
})));

// With a single branch, its semesters are the home page and there is no list of branches.
export const only = branches.length === 1 ? branches[0] : null;

export const whereIs = (s) => (only ? `Semester ${s.sem}` : `${s.branch.code}, semester ${s.sem}`);
export const linkTo = (s) => `/${encodePath(s.key)}/`;
export const playlistsLink = (s) => `${linkTo(s)}playlists/`;
export const dropLink = (s) => `/drop/?subject=${encodePath(s.key)}`;
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// Files if there are any, otherwise playlists and videos. The same link in several units counts once.
export function countText(s) {
  if (s.count) return plural(s.count, "file");
  const links = [...new Set((s.youtube || []).map((y) => y.url))];
  const lists = links.filter((u) => /[?&]list=/.test(u)).length, videos = links.length - lists;
  return [...(lists ? [plural(lists, "playlist")] : []), ...(videos ? [plural(videos, "video")] : [])].join(", ") || "No files yet";
}
export const sizeText = (b) => (b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`);

// A subject is unlocked once it has a file, a playlist or a suggestion, unless its semester is in `locked` in subjects.js.
// A semester or branch is unlocked once any of its subjects is.
export const isOpen = (s) => !s.closed && (s.count > 0 || (s.youtube || []).length > 0 || (s.suggestions || []).length > 0);
// Subjects that only have playlists so far open on that tab.
export const openLink = (s) => (!s.count && isOpen(s) ? playlistsLink(s) : linkTo(s));

// PDFs open in the reader, and so do PowerPoints that have a PDF copy in public/previews/.
export const canRead = (f) => Boolean(f.view || /\.pdf$/i.test(f.name));
const shortPath = (f) => f.path.replace(/^materials\//, "");
export const readLink = (f) => `/read/?file=${encodePath(shortPath(f))}`;

// The file a /read/?file= address points to, and its subject.
export function findRead(short) {
  for (const subject of subjects.filter((s) => !s.closed))
    for (const g of subject.groups) {
      const file = g.files.find((f) => shortPath(f) === short && canRead(f));
      if (file) return { file, subject };
    }
}

// The picture and kind of a playlist or video.
export function videoInfo(y) {
  const url = new URL(y.url), list = url.searchParams.get("list");
  const id = list ? covers[list] : url.searchParams.get("v") || (url.hostname === "youtu.be" ? url.pathname.slice(1) : "");
  return { kind: list ? "Playlist" : "Video", cover: id && `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg` };
}

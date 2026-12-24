import { SITE } from "../subjects.js";

// The kinds of material, and the folder each goes in inside its subject.
export const RESOURCES = [
  { folder: "notes", name: "Notes" },
  { folder: "pyqs/endsems", name: "Endsem papers" },
  { folder: "pyqs/midsems", name: "Midsem papers" },
  { folder: "assignments", name: "Assignments" },
  { folder: "Lab files", name: "Lab files" },
  { folder: "books", name: "Books" },
  { folder: "syllabus", name: "Syllabus" },
];

// Keep the folders, types and size limit in step with supabase.sql, which is what enforces them.
export const TYPES = ["pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "txt", "jpg", "jpeg", "png", "zip"];
const MAX = 50 * 1024 * 1024;

// Uploads open once `upload` is filled in, in subjects.js.
export const uploadsOpen = Boolean(SITE.upload?.url && SITE.upload?.key);

// Why a file can't be accepted, or undefined if it can.
export function problemWith(file) {
  const dot = file.name.lastIndexOf(".");
  if (dot < 1 || !TYPES.includes(file.name.slice(dot + 1).toLowerCase())) return "this file type isn't accepted";
  if (file.size > MAX) return "it is over 50 MB";
  if (!file.size) return "it is empty";
}

// Sends one file. `subject` is its key, like se/sem-4/machine-learning.
// The description and original name are stored with the file, so they can't be separated from it.
export async function uploadFile({ file, subject, resource, description }) {
  const dot = file.name.lastIndexOf(".");
  const ext = file.name.slice(dot + 1).toLowerCase();
  const base = file.name.slice(0, dot).replace(/[^A-Za-z0-9 _.-]+/g, "_").slice(0, 100);
  const id = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, "0")).join("");
  const path = `${subject}/${resource}/${id} ${base}.${ext}`.split("/").map(encodeURIComponent).join("/");
  const details = new TextEncoder().encode(JSON.stringify({ name: file.name, description }));
  const { url, key } = SITE.upload;
  const res = await fetch(`${url}/storage/v1/object/drops/${path}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/octet-stream", "x-metadata": btoa(String.fromCharCode(...details)) },
    body: file,
  });
  if (!res.ok) throw new Error("the upload was refused, please try again later");
}

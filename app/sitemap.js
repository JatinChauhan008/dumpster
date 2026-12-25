import { subjects, isOpen, linkTo, playlistsLink } from "../lib/site";

// sitemap.xml, the list of pages for search engines. Locked subjects and the reader are left out.
export const dynamic = "force-static";
const site = "https://dumpsterdtu.online";

export default function sitemap() {
  const pages = subjects.filter(isOpen).flatMap((s) => [linkTo(s), ...((s.youtube || []).length ? [playlistsLink(s)] : [])]);
  return ["/", "/drop/", ...pages].map((path) => ({ url: site + path }));
}

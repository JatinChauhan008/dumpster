import localFont from "next/font/local";
import { SITE, BASE } from "../lib/site";
import Shell from "../components/Shell";
import Analytics from "../components/Analytics";
import "./globals.css";

// Plus Jakarta Sans, stored here so visitors aren't sent to a font service. License: fonts/LICENSE.txt
const font = localFont({ src: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2", weight: "200 800", variable: "--font", display: "swap" });

export const metadata = {
  title: { default: SITE.title, template: `%s | ${SITE.title}` },
  description: "Free study material for Software Engineering students at DTU. No login, no ads.",
  icons: { icon: { url: `${BASE}/icon.png`, type: "image/png", sizes: "64x64" } },
};

// Runs before the page draws. Sets the theme, so it doesn't flash, and sends old #/ links to their new address.
const early = `(() => {
  let t; try { t = localStorage.getItem("theme"); } catch {}
  document.documentElement.dataset.theme = t || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  if (!location.hash.startsWith("#/")) return;
  const old = location.hash.slice(2).replace(/^(drop\\/)?sem-/, "$1se/sem-").replace(/\\/$/, "");
  location.replace(${JSON.stringify(BASE + "/")} + (old.startsWith("read/") ? "read/?file=" + old.slice(5)
    : old.startsWith("drop/") ? "drop/?subject=" + old.slice(5) : old && old + "/"));
})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={font.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: early }} /></head>
      <body>
        <Shell>{children}</Shell>
        <Analytics />
      </body>
    </html>
  );
}

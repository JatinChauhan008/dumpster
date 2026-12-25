// The part of the address after the domain. Empty on your computer and on the site's own domain.
// On <user>.github.io it is "/dumpster". The publish workflow gets it from Settings > Pages.
const basePath = process.env.PAGES_BASE_PATH || "";

export default {
  output: "export", // plain files in out/, which GitHub Pages can serve
  basePath,
  trailingSlash: true,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

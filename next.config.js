// The site lives at https://<user>.github.io/dumpster/. Set this to "" if it moves to its own domain.
const basePath = "/dumpster";

export default {
  output: "export", // plain files in out/, which GitHub Pages can serve
  basePath,
  trailingSlash: true,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

// The files from node_modules that the templates load, and the source maps
// they name. The build copies these to dist/public/lib, at the same paths.
// The highlight.js script is not here: esbuild bundles it
export const VENDOR_FILES = [
  "bootstrap/dist/css/bootstrap.min.css",
  "bootstrap/dist/css/bootstrap.min.css.map",
  "bootstrap/dist/css/bootstrap.rtl.min.css",
  "bootstrap/dist/css/bootstrap.rtl.min.css.map",
  "bootstrap/dist/js/bootstrap.bundle.min.js",
  "bootstrap/dist/js/bootstrap.bundle.min.js.map",
  "dompurify/dist/purify.min.js",
  "dompurify/dist/purify.min.js.map",
  "highlight.js/styles/a11y-dark.min.css",
  "highlight.js/styles/a11y-light.min.css",
  "jquery/dist/jquery.min.js",
  "marked/lib/marked.umd.js",
  "marked/lib/marked.umd.js.map",
  "sweetalert2/dist/sweetalert2.min.css",
  "sweetalert2/dist/sweetalert2.min.js",
];

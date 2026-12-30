// Modules
import { dest, series, src, task } from "gulp";
import minify_js from "gulp-uglify";
import minify_css from "gulp-clean-css";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { Transform } from "node:stream";
//import minify_html from 'gulp-htmlmin';

// Read the installed version of an npm package
function getPackageVersion(name) {
  const pkg = JSON.parse(
    readFileSync(`./node_modules/${name}/package.json`, "utf8")
  );
  return pkg.version;
}

// Stream transform that replaces __PKG_VERSION:<name>__ placeholders
function replaceVersions() {
  return new Transform({
    objectMode: true,
    transform(file, _encoding, callback) {
      if (file.isBuffer()) {
        let contents = file.contents.toString();
        contents = contents.replace(
          /__PKG_VERSION:([^_]+)__/g,
          (_match, name) => getPackageVersion(name)
        );
        file.contents = Buffer.from(contents);
      }
      callback(null, file);
    },
  });
}

// Vendor Files - Includes CSS, JS, and Images
task("vendor", function () {
  const source = [
    "./node_modules/jquery/dist/**/*.min.js",
    "./node_modules/bootstrap/dist/css/**/*.min.css*",
    "./node_modules/bootstrap/dist/js/**/bootstrap*.min.js*",
    "./node_modules/highlight.js/styles/**/*.min.css",
    "./node_modules/sweetalert2/dist/**/*.min.*",
    "./node_modules/dompurify/dist/purify.min.js",
    "./node_modules/dompurify/dist/purify.min.js.map",
    "./node_modules/marked/lib/marked.umd.js",
    "./node_modules/marked/lib/marked.umd.js.map",
  ];

  return src(source, { base: "./node_modules" }).pipe(
    dest("./dist/public/lib")
  );
});

// HTML
task("html-templates", function () {
  return (
    src("./src/templates/**/*.html")
      // Cannot use due to Mustache/Hogan
      // .pipe(minify_html({
      //   collapseWhitespace: true,
      //   removeComments: true
      // }))
      .pipe(replaceVersions())
      .pipe(dest("./dist/templates"))
  );
});

// CSS
task("css", function () {
  return src(["./src/styles/*.css"])
    .pipe(minify_css())
    .pipe(dest("./dist/public/styles"));
});

// JS (excludes editor.js and the preview.js it imports, which esbuild bundles)
task("js", function () {
  return src([
    "./src/scripts/*.js",
    "!./src/scripts/editor.js",
    "!./src/scripts/preview.js",
  ])
    .pipe(minify_js())
    .pipe(dest("./dist/public/scripts"));
});

// Bundle editor.js with CodeMirror 6 dependencies
task("esbuild", function (done) {
  execSync(
    "npx esbuild src/scripts/editor.js --bundle --minify --format=iife --outfile=dist/public/scripts/editor.js",
    { stdio: "inherit" }
  );
  done();
});

// Bundle highlight.js into a versioned directory
task("esbuild-hljs", function (done) {
  const version = getPackageVersion("highlight.js");
  execSync(
    `npx esbuild node_modules/highlight.js/lib/common.js --bundle --minify --format=iife --global-name=hljs --outfile=dist/public/lib/highlight.js/${version}/highlight.min.js`,
    { stdio: "inherit" }
  );
  done();
});

// Static Files
task("static", function () {
  return src("./src/static/**/*", {
    encoding: false,
    base: "./src/static",
  }).pipe(dest("./dist/public"));
});
// Default
task(
  "default",
  series([
    "vendor",
    "html-templates",
    "css",
    "js",
    "esbuild",
    "esbuild-hljs",
    "static",
  ])
);

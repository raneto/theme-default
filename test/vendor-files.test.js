import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { VENDOR_FILES } from "../vendor-files.js";

const TEMPLATES = "src/templates";
// esbuild bundles highlight.js's script into this folder
const BUNDLED = /^highlight\.js\/__PKG_VERSION:highlight\.js__\//;

// Every file under lib/ that a template loads from node_modules
function templateFiles() {
  let files = new Set();
  for (const name of readdirSync(TEMPLATES, { recursive: true })) {
    if (!name.endsWith(".html")) {
      continue;
    }
    const html = readFileSync(path.join(TEMPLATES, name), "utf8");
    for (const match of html.matchAll(/{{config\.base_url}}\/lib\/([^"]+)"/g)) {
      if (!BUNDLED.test(match[1])) {
        files.add(match[1]);
      }
    }
  }
  return files;
}

// The source map a script or style names in its last comment, if any
function sourceMap(file) {
  if (file.endsWith(".map")) {
    return null;
  }
  const text = readFileSync(path.join("node_modules", file), "utf8");
  const match = text.match(/sourceMappingURL=([^\s*]+)\s*(\*\/)?\s*$/);
  return match ? path.posix.join(path.posix.dirname(file), match[1]) : null;
}

describe("VENDOR_FILES", () => {
  it("has every file the templates load", () => {
    const loaded = [...templateFiles()];
    assert.ok(loaded.length > 0);
    assert.deepEqual(
      loaded.filter((file) => !VENDOR_FILES.includes(file)),
      []
    );
  });

  it("has nothing else but the source maps those files name", () => {
    const loaded = templateFiles();
    const maps = [...loaded].map(sourceMap).filter(Boolean);
    assert.deepEqual(
      VENDOR_FILES.filter((file) => !loaded.has(file) && !maps.includes(file)),
      []
    );
  });

  it("has the source map of each file it has, so none is missing", () => {
    const maps = VENDOR_FILES.map(sourceMap).filter(Boolean);
    assert.deepEqual(
      maps.filter((file) => !VENDOR_FILES.includes(file)),
      []
    );
  });
});

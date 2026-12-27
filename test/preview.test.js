import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  parseVariables,
  replaceVariables,
  resolveAgainstPage,
} from "../src/scripts/preview.js";

const ORIGIN = "https://docs.example.com";

describe("parseVariables", () => {
  it("reads the list the app sends", () => {
    assert.deepEqual(parseVariables('[{"name":"base_url","content":"/kb"}]'), [
      { name: "base_url", content: "/kb" },
    ]);
  });

  it("gives no variables when the app sends none or something else", () => {
    for (const json of [undefined, "", "not json", "{}", "[null, 3]"]) {
      assert.deepEqual(parseVariables(json), []);
    }
  });
});

describe("replaceVariables", () => {
  it("replaces each variable in order, names and contents as written", () => {
    const variables = [
      { name: "a.b", content: "costs $& more" },
      { name: "base_url", content: "/kb" },
      { name: "image_url", content: "/images" },
    ];
    assert.equal(
      replaceVariables(
        "%a.b% %axb% [Home](%base_url%/) ![x](%image_url%/a.png) %unknown%",
        variables
      ),
      "costs $& more %axb% [Home](/kb/) ![x](/images/a.png) %unknown%"
    );
  });
});

describe("resolveAgainstPage", () => {
  it("resolves relative addresses against the page, not its /edit address", () => {
    const resolve = (value, page = "/kb/guide/start") =>
      resolveAgainstPage(value, page, ORIGIN);
    assert.equal(resolve("pic.png"), `${ORIGIN}/kb/guide/pic.png`);
    assert.equal(resolve("../up.png"), `${ORIGIN}/kb/up.png`);
    assert.equal(resolve("/images/a.png"), `${ORIGIN}/images/a.png`);
    assert.equal(resolve("other-page"), `${ORIGIN}/kb/guide/other-page`);
    // A folder's index.md page: its links are inside the folder
    assert.equal(
      resolve("pic.png", "/kb/sub/index"),
      `${ORIGIN}/kb/sub/pic.png`
    );
    assert.equal(
      resolve("https://cdn.example.org/a.png"),
      "https://cdn.example.org/a.png"
    );
  });

  it("keeps in-page anchors, and everything when the page address is unknown", () => {
    assert.equal(
      resolveAgainstPage("#usage", "/kb/guide/start", ORIGIN),
      "#usage"
    );
    assert.equal(resolveAgainstPage("pic.png", "", ORIGIN), "pic.png");
  });
});

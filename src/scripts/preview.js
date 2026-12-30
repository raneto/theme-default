// What the editor's preview needs to match the saved page, kept free of the
// DOM so `npm test` can check it. editor.js bundles it.

// The %name% variables Raneto gave the editor (data-variables), or none when
// the app doesn't send them
export function parseVariables(json) {
  if (!json) {
    return [];
  }
  try {
    const variables = JSON.parse(json);
    return Array.isArray(variables)
      ? variables.filter((v) => v && typeof v.name === "string")
      : [];
  } catch {
    return [];
  }
}

// Replace each %name% with its content, in order and as written, as Raneto
// does when it shows the page
export function replaceVariables(text, variables) {
  let result = text;
  for (const { name, content } of variables) {
    result = result.split(`%${name}%`).join(String(content));
  }
  return result;
}

// Where a link or image points on the saved page: relative addresses resolve
// against the page's own address (data-page-url), not the editor's /edit one.
// In-page anchors, and everything when the address is unknown, stay as they
// are.
export function resolveAgainstPage(value, pageUrl, origin) {
  if (!pageUrl || value.startsWith("#")) {
    return value;
  }
  try {
    return new URL(value, new URL(pageUrl, origin)).href;
  } catch {
    return value;
  }
}

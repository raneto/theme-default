# Changelog

## Unreleased / v0.9.2

- **[Edit]** Google sign-in uses the same user menu as password sign-in
- **[Edit]** Pages and the login page share one head partial (partials/head.html)
- **[Edit]** Search page styles are part of raneto.css, one stylesheet fewer to load
- **[Edit]** Buttons use jQuery .on("click") in place of the deprecated .click()
- **[Edit]** Remove the unused .form-select styles
- **[Add]** Dark mode follows the system setting
- **[Add]** Code blocks follow the system's light or dark setting (highlight.js a11y-light and a11y-dark)
- **[Edit]** The build copies only the vendor files the theme loads
- **[Edit]** The login page starts in the username field with no script needed and leaves empty fields to the browser
- **[Fix]** Right-to-left pages (config.rtl_layout) are set in the HTML, with no script needed
- **[Fix]** The menu hides an empty "Main articles" category, except from editors, who use its Add page button
- **[Add]** Browser tests run in Firefox and WebKit too
- **[Fix]** Pages pass the WCAG 2.2 AA checks: darker teal buttons and text, underlined links in page text, and a label for the editor
- **[Fix]** Each menu category opens and closes on its own, and the menu and the Google sign-in link have labels
- **[Edit]** Remove the editor's unused scroll-sync code and styles
- **[Edit]** Sync repo settings for eslint, prettier, editorconfig
- **[Deps]** Upgrading eslint from v9.39.5 to v10.17.0, with the same lint rules as Raneto
- **[Fix]** Saving after being logged out says so and keeps the edits, to save after logging in again in a new tab
- **[Fix]** The editor's save messages follow the site language
- **[Fix]** Login returns to the page that asked for it, and success no longer shows a warning
- **[Fix]** The editor preview shows images, links and percent-vars as the saved page does, with the same line breaks (#289, #376)
- **[Fix]** A title taken from the first heading is shown once, and a header Title is no longer replaced by it (#208)
- **[Fix]** Error pages show the menu, except to readers who must log in first (#137)
- **[Fix]** Folder index.md pages open at their menu link, and Delete never hides a folder
- **[Fix]** Edit on the home page opens index.md, and Edit links stay on this site (#288)
- **[Edit]** Keep images in a line of text inline; center only images alone in their paragraph (#272)
- **[Fix]** Add Page is on every folder in the menu, and adds the page to that folder's path rather than one guessed from its title (#188, #385)
- **[Fix]** The menu and home page list pages at any folder depth, not only three levels (#53, #365)
- **[Security]** The editor escapes the page text and header fields, so a page's own markup can't add HTML to the editor, and entities such as `&amp;` are no longer changed on save
- **[Fix]** Copy only the marked build the theme loads, with its source map
- **[Fix]** Google Analytics (`config.google_analytics_id`) loads without CSP nonces, on the login page too
- **[Fix]** Add Page and Delete open their dialogs when editing is on without authentication (#218)

## 2026.03.18 / v0.9.1

- **[Edit]** Google Analytics

## 2026.03.10 / v0.9.0

- **[Deps]** Upgrading CodeMirror from v5.65.21 to v6.0.2
- **[Deps]** Packaging Highlight.js locally

## 2026.02.15 / v0.8.3

- **[Deps]** Upgrading jQuery from v3.7.1 to v4.0.0
- **[Deps]** Upgrading marked from v16.3.0 to v17.0.2
- **[Deps]** Upgrading other dependencies (except eslint and codemirror major)

## 2025.09.15 / v0.8.2

- **[Edit]** Better RTL support

## 2025.09.14 / v0.8.1

- **[Edit]** Correcting `sweetalert2` includes
- **[Deps]** Replace `ghostdown` with `marked` and `codemirror` v5.x
- **[Deps]** Remove `fitvids.js` replacing with CSS
- **[Deps]** Remove `masonry-layout` replacing with CSS
- **[Deps]** Remove `jquery.backstretch` as it is unused
- **[Deps]** Upgrade `highlight.js` from v11.9.0 to v11.11.1 (footer CDN link)

## 2025.09.13 / v0.8.0

- **[Edit]** Updated Design (for testing)

## 2025.09.13 / v0.7.0

- **[Edit]** Upgrade ESLint to v9.x
- **[Misc]** Upgrade packages

## 2025.01.02 / v0.6.0

- **[Misc]** Upgrade packages

## 2024.05.02 / v0.5.0

- **[Edit]** Updated Icons
- **[Perf]** Minify JS files
- **[Perf]** Remove unused packages lunr and lunr-languages
- **[Misc]** Add Prettier

## 2024.05.01 / v0.4.0

- **[Deps]** Swap SweetAlert2 `v11.4.8` to fork `@fixhq/sweetalert2@v11.10.8` without protestware
- **[Deps]** Upgrade `gulp` from `v4.0.2` to `v5.0.0`.
- **[Deps]** Remove `bootstrap-rtl` as `bootstrap@v5.x` has native support included.
- **[Deps]** Remove `markdown-toc` as it is unused.

## 2024.04.30 / v0.3.0

- **[Fix]** Word count restored in editor
- **[Fix]** Highlight.js code syntax highlighting restored
- **[Edit]** Highlight.js theme was removed, so moved to new accessibility-focused theme
- **[Deps]** Kept SweetAlert2 at `v11.4.8` due to protestware [CWE-912](https://github.com/advisories/GHSA-qq6h-5g6j-q3cm)
- **[Deps]** Kept `gulp` at `v4.x.x` due to image corruption. Needs further review.
- **[Deps]** Kept `eslint` at `v8.x.x` as plugins have not updated yet.
- **[Deps]** All other dependencies up-to-date

## 2023.08.02 / v0.1.0

- **[Deps]** Upgrade to latest `bootstrap`
- **[Deps]** Kept `marked` at `v5.x.x` due to `v6.x.x` being a major upgrade
- **[Deps]** Kept SweetAlert2 at `v11.4.8` due to protestware [CWE-912](https://github.com/advisories/GHSA-qq6h-5g6j-q3cm)
- **[Deps]** All other dependencies up-to-date

## 2023.06.20 / v0.0.2

All dependencies up-to-date except for `bootstrap` which needs to be a separate task.

- **[Deps]** Dependency upgrades
- **[Deps]** Downgrade SweetAlert2 to `v11.4.8` due to protestware [CWE-912](https://github.com/advisories/GHSA-qq6h-5g6j-q3cm)

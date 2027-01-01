import { basicSetup } from "codemirror";
import { EditorView, keymap } from "@codemirror/view";
import { Compartment, EditorState } from "@codemirror/state";
import { indentWithTab } from "@codemirror/commands";
import { syntaxHighlighting } from "@codemirror/language";
import { markdown, markdownKeymap } from "@codemirror/lang-markdown";
import { tagHighlighter, tags } from "@lezer/highlight";
import {
  parseVariables,
  replaceVariables,
  resolveAgainstPage,
} from "./preview.js";

let $ = window.jQuery;
let marked = window.marked;
let DOMPurify = window.DOMPurify;

// The same Markdown options as Raneto uses for the saved page (marked's
// defaults): a single line break doesn't start a new line
marked.use({
  gfm: true,
});

// Classes for the Markdown the editor colors, so edit.css gives them light and
// dark colors. These are the tags CodeMirror's default style colors
const markdownHighlighter = tagHighlighter([
  { tag: tags.heading, class: "tok-heading" },
  { tag: tags.emphasis, class: "tok-emphasis" },
  { tag: tags.strong, class: "tok-strong" },
  { tag: tags.strikethrough, class: "tok-strikethrough" },
  { tag: tags.link, class: "tok-link" },
  {
    tag: [tags.url, tags.labelName, tags.contentSeparator, tags.atom],
    class: "tok-url",
  },
  { tag: tags.meta, class: "tok-meta" },
  { tag: tags.literal, class: "tok-literal" },
  { tag: tags.string, class: "tok-string" },
  { tag: [tags.escape, tags.regexp], class: "tok-escape" },
  { tag: tags.comment, class: "tok-comment" },
]);

// The system's dark setting, which the editor follows as the page does
const darkScheme = window.matchMedia("(prefers-color-scheme: dark)");

$(document).ready(function () {
  let $textarea = $("#entry-markdown");
  if (!$textarea.length) {
    return;
  }

  // Cache selectors used in high-frequency event handlers
  let $preview = $(".rendered-markdown");
  let $wordCount = $(".entry-word-count");
  // From Raneto, so the preview shows what the saved page will
  let variables = parseVariables($textarea.attr("data-variables"));
  let pageUrl = $textarea.attr("data-page-url") || "";

  // Update preview function
  function updatePreview(doc) {
    let text = doc.toString();
    try {
      // Sanitized into a fragment, which loads nothing, so images are only
      // fetched once they point where the saved page's do
      let fragment = DOMPurify.sanitize(
        marked.parse(replaceVariables(text, variables)),
        { RETURN_DOM_FRAGMENT: true }
      );
      fragment.querySelectorAll("img[src], a[href]").forEach(function (el) {
        let attribute = el.tagName === "IMG" ? "src" : "href";
        el.setAttribute(
          attribute,
          resolveAgainstPage(
            el.getAttribute(attribute),
            pageUrl,
            window.location.origin
          )
        );
      });
      $preview.empty().append(fragment);
    } catch (e) {
      $preview
        .empty()
        .append(
          $('<div class="alert alert-danger"></div>').text(
            "Error parsing markdown: " + e.message
          )
        );
    }
    updateWordCount(text);
  }

  // Update word count
  function updateWordCount(text) {
    let words = text.match(/\S+/g);
    $wordCount.text((words ? words.length : 0) + " words");
  }

  // CodeMirror's dark cursor, selection, gutters and panels, when dark
  let colorScheme = new Compartment();

  // Build editor extensions
  let extensions = [
    basicSetup,
    markdown(),
    syntaxHighlighting(markdownHighlighter),
    colorScheme.of(EditorView.darkTheme.of(darkScheme.matches)),
    keymap.of([...markdownKeymap, indentWithTab]),
    EditorView.lineWrapping,
    EditorState.tabSize.of(2),
    // The hidden textarea's label names the editor for screen readers
    EditorView.contentAttributes.of({
      "aria-label": $("label[for='entry-markdown']").text().trim(),
    }),
    EditorView.updateListener.of(function (update) {
      if (update.docChanged) {
        updatePreview(update.state.doc);
      }
    }),
  ];

  // Pass CSP nonce so CodeMirror's injected <style> tags are allowed
  let cspNonce = window.rn_csp_nonce;
  if (cspNonce) {
    extensions.push(EditorView.cspNonce.of(cspNonce));
  }

  // Create CodeMirror 6 editor
  let view = new EditorView({
    doc: $textarea.val(),
    extensions: extensions,
    parent: $textarea[0].parentNode,
  });

  darkScheme.addEventListener("change", function (event) {
    view.dispatch({
      effects: colorScheme.reconfigure(EditorView.darkTheme.of(event.matches)),
    });
  });

  // Hide the original textarea
  $textarea.hide();

  // Store view instance for raneto.js save access
  $textarea.data("cmView", view);

  // Initial preview update
  updatePreview(view.state.doc);
});

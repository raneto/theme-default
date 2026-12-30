(function ($, hljs) {
  "use strict";

  let base_url = window.rn_base_url || "";

  let current_category;

  // Display a status message in the edit page alert bar, with an optional
  // link ({ href, text }) that opens in a new tab
  function showEditStatus(message, alertClass, link) {
    let $status = $("#edit-status");
    $status.slideUp(function () {
      $status
        .text(message)
        .removeClass()
        .addClass("alert " + alertClass);
      if (link) {
        $status.append(
          " ",
          $("<a>", {
            href: link.href,
            target: "_blank",
            rel: "noopener",
            class: "alert-link",
            text: link.text,
          })
        );
      }
      $status.slideDown();
    });
  }

  // Raneto answers a request from a logged-out browser with 401
  function isLoggedOut(jqXHR) {
    return jqXHR.status === 401 || jqXHR.status === 403;
  }

  // The login page, coming back to this page after the login
  function loginUrlForThisPage() {
    return (
      base_url + "/login?next=" + encodeURIComponent("/" + getRelativePath())
    );
  }

  // Extract the relative file path from the current URL
  function getRelativePath() {
    let pathname = window.location.pathname;
    let base_path = base_url.replace(window.location.origin, "");

    if (base_path && pathname.indexOf(base_path) === 0) {
      pathname = pathname.substring(base_path.length);
    }
    if (pathname.charAt(0) === "/") {
      pathname = pathname.substring(1);
    }
    return pathname;
  }

  // Reject paths containing traversal sequences
  function isValidPath(path) {
    let decoded = decodeURIComponent(path);
    return decoded.indexOf("..") === -1 && decoded.indexOf("\0") === -1;
  }

  function formatAjaxError(jqXHR) {
    return jqXHR.status
      ? "Error: " + jqXHR.status + " " + jqXHR.statusText
      : "Network error. Please check your connection.";
  }

  function handleAjaxError(jqXHR) {
    if (isLoggedOut(jqXHR)) {
      window.location = loginUrlForThisPage();
      return;
    }
    Swal.fire({
      icon: "error",
      title: formatAjaxError(jqXHR),
      showConfirmButton: true,
    });
  }

  // A paragraph that holds one image and no text, such as ![x](a.png) or
  // [![x](a.png)](link) on a line of its own
  function isImageOnly(paragraph) {
    return (
      paragraph.textContent.trim() === "" &&
      paragraph.querySelectorAll("img").length === 1 &&
      paragraph.querySelectorAll("*").length ===
        paragraph.querySelectorAll("a, img").length
    );
  }

  $(document).ready(function () {
    // Enable Highlighting and other
    // things when there is content
    if ($(".content").length) {
      // Syntax highlighting
      hljs.highlightAll();

      // Add Bootstrap styling to tables
      $(".content table").addClass("table");

      // Images stay in the line of text, as in Markdown; an image alone in its
      // paragraph (or in a link alone there) is shown as a centered block
      $(".content p").each(function () {
        if (isImageOnly(this)) {
          this.classList.add("image-only");
        }
      });
    }

    // Modal: Add Page Confirm
    $("#add-page-confirm").click(function () {
      let name = $("#page-name").val().trim().replace(/\s+/g, "-");
      if (!name) {
        return;
      }
      $("#addModal").modal("hide");
      $.post(
        base_url + "/rn-add-page",
        {
          name: name,
          category: current_category,
        },
        function (data) {
          if (data.status === 0) {
            let redirect = [""];
            if (current_category !== "") {
              redirect = redirect.concat(
                current_category.split("/").map(encodeURIComponent)
              );
            }
            redirect.push(encodeURIComponent(name));
            redirect.push("edit");
            window.location = base_url + redirect.join("/");
          } else {
            Swal.fire({
              icon: "error",
              title: "Error adding page",
              showConfirmButton: true,
            });
          }
        }
      ).fail(handleAjaxError);
    });

    // Modal: Delete Page Confirm
    $("#delete-page-confirm").click(function () {
      // The page's own file as Raneto names it ("sub/index" on /sub/), or,
      // with a Raneto that doesn't, the page's address, which is URL-encoded
      let file = $(this).attr("data-file");
      if (!file) {
        let file_path = getRelativePath();
        if (!isValidPath(file_path)) {
          return;
        }
        file = decodeURI(file_path);
      }

      $("#deleteModal").modal("hide");
      $.post(
        base_url + "/rn-delete",
        {
          file: file,
        },
        function (data) {
          if (data.status === 0) {
            window.location = base_url + "/";
          } else {
            Swal.fire({
              icon: "error",
              title: "Error deleting page",
              showConfirmButton: true,
            });
          }
        }
      ).fail(handleAjaxError);
    });

    // Add Page
    // Each button carries its folder's path; "" is the top level. Read the
    // attribute itself: .data() would turn a folder such as "2024" into a number
    $(".add-page").click(function () {
      current_category = $(this).attr("data-category") || "";
    });

    // Make categories clickable to expand/collapse
    // Uses event delegation so collapse links created by init.js
    // don't need to exist at binding time
    $(document).on("click", "li.category", function (e) {
      // Don't trigger if clicking on a link, button, or input
      if (
        $(e.target).is("a, button, input, .add-page") ||
        $(e.target).closest("a, button, .add-page").length
      ) {
        return;
      }

      // Find the collapse toggle link in this category
      let collapseLink = $(this).find(
        ".category-title-text a[data-bs-toggle='collapse']"
      );
      if (collapseLink.length) {
        collapseLink[0].click();
      }
    });

    // New Category
    $("#newCategory").on("keydown", function (e) {
      if (e.key === "Enter") {
        let category = $(this).val().trim().toLowerCase().replace(/\s+/g, "-");
        if (!category) {
          return;
        }
        $.post(
          base_url + "/rn-add-category",
          {
            category: category,
          },
          function (_data) {
            location.reload();
          }
        ).fail(handleAjaxError);
      }
    });

    // Close Edit
    $(".close-edit").click(function () {
      // Remove the trailing "/edit"
      let the_arr = window.location.href.split("/");
      the_arr.pop();
      window.location = the_arr.join("/");
    });

    // Load translations (used for save status messages)
    let translations = null;
    $.getJSON(
      base_url + "/translations/" + $("html").prop("lang") + ".json",
      // No data argument: jQuery 4 reads a null one as a missing callback
      function (lang) {
        translations = lang;
      }
    ).fail(function () {
      // Translations are optional — fallback strings are used when null
    });

    // Save Page
    $(".save-page").click(function () {
      let pathname = getRelativePath();

      // Remove trailing /edit
      if (pathname.endsWith("/edit")) {
        pathname = pathname.substring(0, pathname.length - 5);
      }

      if (!isValidPath(pathname)) {
        return;
      }

      // Save CodeMirror content back to textarea
      let $textarea = $("#entry-markdown");
      let cmView = $textarea.data("cmView");
      if (cmView) {
        $textarea.val(cmView.state.doc.toString());
      }

      $.post(
        base_url + "/rn-edit",
        {
          file: decodeURI(pathname),
          content: $textarea.val(),
          meta_title: $("#entry-metainfo-title").val(),
          meta_description: $("#entry-metainfo-description").val(),
          meta_sort: $("#entry-metainfo-sort").val(),
        },
        function (data) {
          let savedMsg = translations
            ? translations.edit.pageSaved
            : "Page saved";
          let errorMsg = translations
            ? translations.edit.pageSaveError
            : "Error saving page";
          if (data.status === 0) {
            showEditStatus(savedMsg, "alert-success");
          } else {
            showEditStatus(errorMsg, "alert-warning");
          }
        }
      ).fail(function (jqXHR) {
        // Leaving the page would lose the text: log in in another tab, then
        // press Save again here
        if (isLoggedOut(jqXHR)) {
          showEditStatus(
            (translations && translations.edit.loggedOut) ||
              "You were logged out, so the page is not saved yet. Log in again, then press Save.",
            "alert-danger",
            {
              href: base_url + "/login",
              text:
                (translations && translations.edit.logInNewTab) ||
                "Log in (opens in a new tab)",
            }
          );
          return;
        }
        showEditStatus(formatAjaxError(jqXHR), "alert-danger");
      });
    });
  });
})(jQuery, hljs);

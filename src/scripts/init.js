// Initialize Raneto base URL
// This variable is used by other scripts to construct proper URLs
// The actual value is set via a data attribute on the script tag
(function () {
  // Get the script element
  let scriptElement =
    document.currentScript || document.querySelector("script[data-base-url]");

  // Get base URL from data attribute
  if (scriptElement && scriptElement.dataset.baseUrl) {
    window.rn_base_url = scriptElement.dataset.baseUrl;
  } else {
    // Fallback to current origin if not set
    window.rn_base_url = window.location.origin;
  }

  // Expose CSP nonce for libraries that inject inline styles (e.g. CodeMirror)
  if (scriptElement && scriptElement.dataset.cspNonce) {
    window.rn_csp_nonce = scriptElement.dataset.cspNonce;
  }

  // The message for a request to Raneto that failed, from jQuery's jqXHR
  window.rn_ajax_error_message = function (jqXHR) {
    return jqXHR.status
      ? "Error: " + jqXHR.status + " " + jqXHR.statusText
      : "Network error. Please check your connection.";
  };

  // The sidebar menu's categories, after the DOM is loaded. When collapsible,
  // each title opens and closes its own list of pages; the category of the
  // page being read starts open. Ids come from the category's place in the
  // menu: categories often share a sort value.
  document.addEventListener("DOMContentLoaded", function () {
    let categories = document.querySelectorAll(".menu > li.category");
    categories.forEach(function (category, index) {
      let titleElement = category.querySelector("h5.category-title");
      let titleTextSpan = category.querySelector(".category-title-text");
      let menu = category.querySelector("ul.pages");
      if (!titleElement || !titleTextSpan || !menu) {
        return;
      }
      let title = titleElement.dataset.title;

      if (titleElement.dataset.collapsible !== "true") {
        titleTextSpan.textContent = title;
        return;
      }

      let id = "category_" + index;
      let isOpen = menu.dataset.active === "true";
      menu.id = id;
      menu.classList.add("collapse");
      if (isOpen) {
        menu.classList.add("show");
      }

      // Bootstrap keeps aria-expanded up to date after the first toggle
      let link = document.createElement("a");
      link.href = "#" + id;
      link.setAttribute("role", "button");
      link.setAttribute("data-bs-toggle", "collapse");
      link.setAttribute("aria-controls", id);
      link.setAttribute("aria-expanded", String(isOpen));
      link.textContent = title;
      titleTextSpan.appendChild(link);
    });
  });
})();

// Google Analytics 4, set up from a file rather than an inline script, so it
// works under a Content Security Policy without nonces. The measurement ID
// comes from the data-ga-id attribute on this script's tag.
(function () {
  let scriptElement = document.currentScript;
  let id = scriptElement && scriptElement.dataset.gaId;
  if (!id) {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", id);
})();

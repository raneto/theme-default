jQuery(document).ready(function () {
  "use strict";

  let base_url = window.rn_base_url || "";

  // The fields are required, so the browser stops an empty submit first
  $(".login-form").on("submit", function (e) {
    e.preventDefault();

    $.post(base_url + "/rn-login", $(this).serialize(), function (data) {
      // Raneto answers status 1 for a login, 0 for wrong credentials
      let success = data.status === 1;
      Swal.fire({
        icon: success ? "success" : "warning",
        title: data.message,
        timer: success ? 1000 : null,
        showConfirmButton: true,
        didClose: function () {
          if (success) {
            // Back to the page that asked for the login, which Raneto checks
            window.location = data.redirect || base_url + "/";
          }
        },
      });
    }).fail(function (jqXHR) {
      Swal.fire({
        icon: "error",
        title: window.rn_ajax_error_message(jqXHR),
        showConfirmButton: true,
      });
    });
  });
});

jQuery(document).ready(function () {
  "use strict";

  let base_url = window.rn_base_url || "";

  // Focus on username field on load
  let usernameField = document.getElementById("form-username");
  if (usernameField) {
    usernameField.focus();
  }

  // Form validation
  $(
    '.login-form input[type="text"], .login-form input[type="password"], .login-form textarea'
  ).on("focus", function () {
    $(this).removeClass("input-error");
  });

  $(".login-form").on("submit", function (e) {
    e.preventDefault();

    $(this)
      .find('input[type="text"], input[type="password"], textarea')
      .each(function () {
        if ($(this).val() === "") {
          $(this).addClass("input-error");
        } else {
          $(this).removeClass("input-error");
        }
      });

    if ($(this).find(".input-error").length === 0) {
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
        let msg = jqXHR.status
          ? "Error: " + jqXHR.status + " " + jqXHR.statusText
          : "Network error. Please check your connection.";
        Swal.fire({
          icon: "error",
          title: msg,
          showConfirmButton: true,
        });
      });
    }
  });
});

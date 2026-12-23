// Contact form — static-site friendly: validate, then compose an email
// through the visitor's mail client. To switch to real form delivery,
// register a free Formspree endpoint and POST to it instead.
(() => {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("cf-status");
  if (!form) return;

  const RECIPIENT = "hello@yourname.com";

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());
    const invalid = [...form.elements].filter(
      (el) => el.willValidate && !el.checkValidity()
    );

    if (invalid.length) {
      invalid.forEach((el) => el.classList.add("is-invalid"));
      status.textContent = "Please fill in the highlighted fields.";
      status.className = "form-status is-error";
      invalid[0].focus();
      return;
    }

    const subject = encodeURIComponent(
      data.subject?.trim() || `Portfolio message from ${data.name}`
    );
    const body = encodeURIComponent(
      `Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`
    );

    status.textContent = "Opening your email app…";
    status.className = "form-status is-ok";
    window.location.href = `mailto:${RECIPIENT}?subject=${subject}&body=${body}`;
  });

  form.querySelectorAll("input, textarea").forEach((el) => {
    el.addEventListener("input", () => el.classList.remove("is-invalid"));
  });
})();

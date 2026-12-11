/* Page contact : validation des champs avant envoi (l'envoi réel est fictif). */
(function () {
  const { emailValide } = window.Utils;
  const form = document.getElementById("contact-form");
  const statut = document.getElementById("contact-statut");

  // Chaque règle renvoie un message d'erreur, ou "" si le champ est valide.
  const regles = {
    nom: (v) => (v.trim().length >= 2 ? "" : "Saisissez votre nom (2 caractères minimum)."),
    email: (v) => (emailValide(v) ? "" : "Saisissez une adresse e-mail valide, par exemple prenom@domaine.fr."),
    message: (v) => (v.trim().length >= 10 ? "" : "Votre message doit faire au moins 10 caractères.")
  };

  function verifier(champ) {
    const erreur = regles[champ.name](champ.value);
    champ.setAttribute("aria-invalid", String(Boolean(erreur)));
    document.getElementById(`${champ.id}-err`).textContent = erreur;
    return !erreur;
  }

  const champs = [...form.querySelectorAll("[name]")];

  // Une fois un champ signalé, on le revalide à la frappe pour retirer l'erreur dès que c'est corrigé.
  champs.forEach((champ) => {
    champ.addEventListener("blur", () => { if (champ.value !== "") verifier(champ); });
    champ.addEventListener("input", () => { if (champ.getAttribute("aria-invalid") === "true") verifier(champ); });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const invalides = champs.filter((champ) => !verifier(champ));
    if (invalides.length) {
      statut.className = "form-msg is-error";
      statut.textContent = `${invalides.length} champ${invalides.length > 1 ? "s" : ""} à corriger.`;
      invalides[0].focus();
      return;
    }
    statut.className = "form-msg is-ok";
    statut.textContent = "Merci, votre message est prêt. L'envoi réel sera branché pendant le cours.";
    form.reset();
    champs.forEach((champ) => champ.removeAttribute("aria-invalid"));
  });
})();

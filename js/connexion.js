/* Page connexion : validation des champs (aucune authentification réelle, site fictif). */
(function () {
  const { emailValide } = window.Utils;
  const form = document.getElementById("connexion-form");
  const statut = document.getElementById("connexion-statut");
  const mdp = document.getElementById("mdp");

  const regles = {
    email: (v) => (emailValide(v) ? "" : "Saisissez une adresse e-mail valide, par exemple prenom@domaine.fr."),
    mdp: (v) => (v.length >= 8 ? "" : "Le mot de passe doit faire au moins 8 caractères.")
  };

  function verifier(champ) {
    const erreur = regles[champ.name](champ.value);
    champ.setAttribute("aria-invalid", String(Boolean(erreur)));
    document.getElementById(`${champ.id}-err`).textContent = erreur;
    return !erreur;
  }

  const champs = [...form.querySelectorAll("[name]")];

  champs.forEach((champ) => {
    champ.addEventListener("blur", () => { if (champ.value !== "") verifier(champ); });
    champ.addEventListener("input", () => { if (champ.getAttribute("aria-invalid") === "true") verifier(champ); });
  });

  document.getElementById("afficher-mdp").addEventListener("change", (e) => {
    mdp.type = e.target.checked ? "text" : "password";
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
    statut.textContent = "Champs valides. La connexion réelle sera branchée pendant le cours.";
    form.reset();
    mdp.type = "password";
    champs.forEach((champ) => champ.removeAttribute("aria-invalid"));
  });
})();

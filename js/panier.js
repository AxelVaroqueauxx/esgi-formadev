/* Page panier : affichage, retrait d'une formation, total. */
(function () {
  const CLE_PANIER = "formadev-panier";
  const { FORMATIONS } = window.CATALOGUE;
  const { formaterPrix, formaterDuree } = window.Utils;

  const $ = (id) => document.getElementById(id);
  const liste = $("panier-liste");
  const contenu = $("panier-contenu");
  const vide = $("panier-vide");
  const resume = $("panier-resume");

  function lire() {
    try {
      const valeur = JSON.parse(localStorage.getItem(CLE_PANIER));
      return Array.isArray(valeur) ? valeur : [];
    } catch { return []; }
  }

  function ecrire(ids) {
    try { localStorage.setItem(CLE_PANIER, JSON.stringify(ids)); } catch { /* stockage indisponible */ }
  }

  function annoncer(message) {
    const zone = document.querySelector(".toast");
    zone.textContent = message;
    zone.classList.add("is-visible");
    clearTimeout(annoncer.minuteur);
    annoncer.minuteur = setTimeout(() => zone.classList.remove("is-visible"), 4000);
  }

  function creerLigne(f) {
    const li = document.createElement("li");
    li.className = "cart-item";
    li.innerHTML = `
      <div class="cover cover--${f.couleur} cart-item__cover" aria-hidden="true"></div>
      <div class="cart-item__info">
        <h2 class="cart-item__title"><a href="formation.html?id=${encodeURIComponent(f.id)}"></a></h2>
        <p class="cart-item__meta"></p>
      </div>
      <p class="price cart-item__price"></p>
      <button class="btn btn--plain btn--sm" type="button" data-retirer="${f.id}"></button>`;
    li.querySelector(".cover").textContent = f.sigle;
    li.querySelector("a").textContent = f.titre;
    li.querySelector(".cart-item__meta").textContent =
      `${f.niveau} · ${formaterDuree(f.heures)} · ${window.CATALOGUE.CATEGORIES[f.categorie]}`;
    li.querySelector(".price").textContent = formaterPrix(f.prix);
    const bouton = li.querySelector("button");
    bouton.textContent = "Retirer";
    bouton.setAttribute("aria-label", `Retirer « ${f.titre} » du panier`);
    return li;
  }

  function afficher() {
    // Les identifiants inconnus (catalogue modifié) sont ignorés.
    const formations = lire().map((id) => FORMATIONS.find((f) => f.id === id)).filter(Boolean);
    document.querySelectorAll("[data-cart-count]").forEach((el) => (el.textContent = formations.length));

    const estVide = formations.length === 0;
    contenu.hidden = estVide;
    vide.hidden = !estVide;
    resume.textContent = estVide
      ? ""
      : `${formations.length} formation${formations.length > 1 ? "s" : ""} dans votre panier.`;

    liste.replaceChildren(...formations.map(creerLigne));
    $("recap-nb").textContent = formations.length;
    $("recap-duree").textContent = formaterDuree(formations.reduce((s, f) => s + f.heures, 0));
    $("recap-total").textContent = formaterPrix(formations.reduce((s, f) => s + f.prix, 0));
  }

  liste.addEventListener("click", (e) => {
    const bouton = e.target.closest("[data-retirer]");
    if (!bouton) return;
    const id = bouton.dataset.retirer;
    const formation = FORMATIONS.find((f) => f.id === id);
    ecrire(lire().filter((x) => x !== id));
    afficher();
    annoncer(`« ${formation ? formation.titre : "Formation"} » retirée du panier.`);
    // Le bouton cliqué disparaît : on redonne le focus à un élément utile.
    (liste.querySelector("[data-retirer]") || document.querySelector("#panier-vide a") || document.body).focus?.();
  });

  $("vider").addEventListener("click", () => {
    ecrire([]);
    afficher();
    annoncer("Votre panier a été vidé.");
    document.querySelector("#panier-vide a").focus();
  });

  $("valider").addEventListener("click", () => {
    annoncer("Site fictif : la commande n'est pas réellement envoyée.");
  });

  window.addEventListener("storage", afficher);
  afficher();
})();

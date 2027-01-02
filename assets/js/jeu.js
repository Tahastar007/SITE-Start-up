const dossiers = {
  reemploi: {
    title: "Seconde Trame",
    strengths: [
      "La proposition de valeur répond à un enjeu concret de réemploi.",
      "Les usages professionnels visés sont clairement identifiables.",
      "Le modèle peut s’appuyer sur des partenariats d’approvisionnement à documenter."
    ],
    weaknesses: [
      "La disponibilité et la régularité des matières premières restent à démontrer.",
      "Les coûts de transformation et la marge par produit doivent être détaillés.",
      "Les premiers débouchés commerciaux et les preuves de demande sont à préciser."
    ],
    investmentView: "Le projet répond à un enjeu identifiable, mais la décision dépendrait de la sécurisation des approvisionnements et de la démonstration d’une marge viable."
  },
  eau: {
    title: "Claircourant",
    strengths: [
      "Le problème adressé est compréhensible pour les organisations ciblées.",
      "Une offre de suivi récurrent pourrait faciliter la relation client dans le temps.",
      "Les gains attendus peuvent être évalués à partir de données d’usage."
    ],
    weaknesses: [
      "Les modalités d’installation et la compatibilité avec les équipements existants sont à clarifier.",
      "Le cycle de vente et les personnes décisionnaires côté client doivent être décrits.",
      "La méthode de mesure des résultats et les hypothèses financières sont à étayer."
    ],
    investmentView: "La proposition peut être pertinente pour des sites professionnels, à condition de vérifier l’intégration technique, la volonté de payer et la durée du cycle de vente."
  },
  mobilier: {
    title: "Atelier Modul",
    strengths: [
      "Le bénéfice d’usage est concret : adapter l’espace sans remplacer tout le mobilier.",
      "Une gamme modulaire permet de présenter une offre structurée.",
      "La fabrication et les choix de matériaux peuvent être expliqués de façon tangible."
    ],
    weaknesses: [
      "La capacité de production et les délais doivent être alignés sur le plan commercial.",
      "Les coûts de stockage, livraison et retours doivent apparaître dans les prévisions.",
      "Le positionnement face aux offres existantes mérite des éléments comparatifs."
    ],
    investmentView: "L’offre est facile à visualiser, mais l’analyse devrait confirmer la différenciation et la rentabilité après fabrication, livraison et retours."
  }
};

const caseButtons = document.querySelectorAll("[data-case]");
const caseDetails = document.getElementById("case-details");
const caseResults = document.getElementById("case-results");

function createList(items) {
  const list = document.createElement("ul");
  items.forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    list.append(item);
  });
  return list;
}

function addFeedbackCard(id, dossier, selectedId) {
  const card = document.createElement("article");
  card.className = "case-feedback";
  if (id === selectedId) card.classList.add("is-selected");

  const badge = document.createElement("span");
  badge.className = "case-fictional";
  badge.textContent = id === selectedId ? "Votre choix" : "Autre dossier";

  const title = document.createElement("h3");
  title.textContent = dossier.title;

  const investmentView = document.createElement("p");
  investmentView.className = "case-investment-view";
  const label = document.createElement("strong");
  label.textContent = "Lecture pour un investisseur : ";
  investmentView.append(label, dossier.investmentView);

  const details = document.createElement("div");
  details.className = "case-detail-grid";
  [
    ["Forces du dossier", dossier.strengths],
    ["Points à examiner", dossier.weaknesses]
  ].forEach(([headingText, items]) => {
    const column = document.createElement("div");
    const heading = document.createElement("h4");
    heading.textContent = headingText;
    column.append(heading, createList(items));
    details.append(column);
  });

  card.append(badge, title, investmentView, details);
  caseResults.append(card);
}

function renderFeedback(selectedId) {
  caseResults.replaceChildren();
  Object.entries(dossiers).forEach(([id, dossier]) => {
    addFeedbackCard(id, dossier, selectedId);
  });
}

caseButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const dossier = dossiers[button.dataset.case];
    if (!dossier) return;

    caseButtons.forEach((choice) => {
      choice.setAttribute("aria-pressed", String(choice === button));
    });
    document.getElementById("case-summary").textContent = `Vous financeriez ${dossier.title}. Voici une comparaison argumentée des trois dossiers fictifs ; votre choix est signalé.`;
    document.getElementById("case-status").textContent = `Votre choix : ${dossier.title}. Le retour argumenté sur les trois dossiers est affiché ci-dessous.`;
    renderFeedback(button.dataset.case);
    caseDetails.hidden = false;
    caseDetails.focus();
  });
});


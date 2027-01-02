const modelStages = {
  diagnostic: {
    kicker: "Étape 01",
    title: "Diagnostiquer la situation",
    description: "Faire le point sur l’activité, le besoin de financement, les informations disponibles et les questions à clarifier.",
    question: "une présentation de l’entreprise, les chiffres disponibles et une première estimation de l’usage des fonds."
  },
  dossier: {
    kicker: "Étape 02",
    title: "Structurer le dossier",
    description: "Mettre en cohérence les hypothèses financières, le marché, l’équipe, la gouvernance et la stratégie.",
    question: "les prévisions et leurs hypothèses, les informations de marché et les rôles de l’équipe."
  },
  echange: {
    kicker: "Étape 03",
    title: "Préparer les échanges",
    description: "Clarifier le message, les questions à anticiper et les profils d’investisseurs à rechercher.",
    question: "le montant recherché envisagé, l’utilisation des fonds et les critères d’investisseurs recherchés."
  }
};

const modelButtons = [...document.querySelectorAll("[data-model-stage]")];

if (modelButtons.length) {
  const kicker = document.querySelector("#model-kicker");
  const title = document.querySelector("#model-title");
  const description = document.querySelector("#model-description");
  const question = document.querySelector(".model-question strong");

  modelButtons.forEach(button => {
    button.addEventListener("click", () => {
      const stage = modelStages[button.dataset.modelStage];
      modelButtons.forEach(item => {
        const isActive = item === button;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });
      kicker.textContent = stage.kicker;
      title.textContent = stage.title;
      description.textContent = stage.description;
      question.nextSibling.textContent = ` ${stage.question}`;
    });
  });
}


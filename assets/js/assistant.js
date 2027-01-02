// Base de réponses FAQ et assistant local. Les recherches ne quittent pas le navigateur.
const assistantFaq = [
  {
    question: "Quels services propose GUEZ CONSULTING ?",
    answer: "Nous proposons un diagnostic, la structuration du dossier investisseur et un accompagnement à la levée de fonds.",
    keywords: ["services", "prestation", "accompagnement", "offre", "mission"]
  },
  {
    question: "Comment se déroule l’accompagnement ?",
    answer: "La démarche commence par le diagnostic, puis la structuration du dossier. Une préparation à la mise en relation peut ensuite être envisagée.",
    keywords: ["deroulement", "etapes", "methode", "processus"]
  },
  {
    question: "Comment fonctionne le pont 3D ?",
    answer: "Le pont 3D se règle avec cinq curseurs : finances, marché, équipe, gouvernance et stratégie. Le score est calculé sur 100. Le pont reste coupé si l’un des piliers est inférieur à 5.",
    keywords: ["pont", "3d", "curseur", "score", "pilier", "coupe"]
  },
  {
    question: "Quels sont les tarifs ?",
    answer: "Tarifs indicatifs de démonstration : Diagnostic, 1 500 DH, durée indicative d’une semaine ; Dossier investisseur, 9 000 DH, durée indicative de quatre semaines ; Accompagnement levée, 25 000 DH, durée indicative de trois mois. Pour les trois formules : 50 % à la commande, 50 % à la livraison.",
    keywords: ["tarif", "prix", "cout", "combien", "honoraires"]
  },
  {
    question: "Comment fonctionne le simulateur ?",
    answer: "Le simulateur utilise les revenus, dépenses, versements et taux hypothétiques que vous saisissez pour afficher un scénario mensuel. Il est pédagogique : ses résultats ne sont ni des prévisions ni un conseil financier.",
    keywords: ["simulateur", "simulation", "salaire", "revenu", "budget", "investissement", "taux"]
  },
  {
    question: "Quels sont les délais ?",
    answer: "Durées indicatives : Diagnostic, 1 semaine ; Dossier investisseur, 4 semaines ; Accompagnement levée, 3 mois.",
    keywords: ["delai", "duree", "temps", "calendrier", "quand"]
  },
  {
    question: "Quels documents préparer ?",
    answer: "Vous pouvez réunir votre présentation, vos prévisions et hypothèses, les éléments de marché, l’organisation de l’équipe et les informations de gouvernance disponibles.",
    keywords: ["document", "preparer", "dossier", "pieces", "previsions", "financier"]
  },
  {
    question: "Comment la confidentialité est-elle traitée ?",
    answer: "Les modalités de confidentialité et de traitement des informations sont à convenir avant tout partage. Évitez d’inclure des éléments sensibles tant que ce cadre n’est pas défini.",
    keywords: ["confidentialite", "confidentiel", "donnees", "protection", "secret"]
  },
  {
    question: "À qui s’adresse l’accompagnement ?",
    answer: "Il s’adresse aux dirigeants de PME et aux fondateurs de startups qui préparent une levée de fonds ou souhaitent évaluer leur dossier.",
    keywords: ["pme", "startup", "entreprise", "fondateur", "dirigeant", "client"]
  },
  {
    question: "Le diagnostic garantit-il un financement ?",
    answer: "Non. Le diagnostic aide à identifier les points à clarifier. La décision de financement appartient aux investisseurs et ne peut pas être garantie.",
    keywords: ["garantie", "financement", "fonds", "investisseur", "resultat", "promesse"]
  },
  {
    question: "Comment ma demande est-elle transmise ?",
    answer: "Après validation du formulaire, votre messagerie s’ouvre avec un brouillon prérempli. Vérifiez les informations puis cliquez sur Envoyer pour transmettre votre demande.",
    keywords: ["formulaire", "envoi", "envoyer", "donnee", "donnees", "messagerie", "mail"]
  },
  {
    question: "Que comprend le Diagnostic ?",
    answer: "La formule Diagnostic prévoit un entretien de cadrage, une lecture du dossier existant et un plan de priorités. Tarif indicatif de démonstration : 1 500 DH. Durée indicative : 1 semaine. Conditions : 50 % à la commande, 50 % à la livraison.",
    keywords: ["diagnostic", "contenu", "lecture", "cadrage"]
  },
  {
    question: "Comment contacter l’équipe ?",
    answer: "Utilisez le formulaire de demande de diagnostic sur la page Contact ou écrivez à mohamedtahaguezri@gmail.com. Le formulaire ouvre un brouillon que vous devrez envoyer vous-même.",
    keywords: ["contact", "email", "ecrire", "adresse", "joindre", "mail"]
  }
];

const assistantPanel = document.querySelector("#faq-assistant");
const assistantTrigger = document.querySelector("#faq-assistant-launch");

if (assistantPanel && assistantTrigger) {
  const input = assistantPanel.querySelector("input");
  const form = assistantPanel.querySelector(".assistant-form");
  const log = assistantPanel.querySelector(".assistant-log");
  const closeButton = assistantPanel.querySelector(".assistant-close");
  const suggestions = assistantPanel.querySelector(".assistant-suggestions");
  const commonWords = new Set([
    "quel", "quelle", "quels", "quelles", "sont", "est", "etre", "dans", "avant",
    "avec", "pour", "mon", "ma", "mes", "les", "des", "une", "vous", "nous",
    "comment", "pouvez", "faire", "cela", "cette", "votre", "vos", "qui", "quoi"
  ]);
  const normalize = value => value.toLocaleLowerCase("fr")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  function addMessage(text, isUser = false, linkToContact = false) {
    const message = document.createElement("p");
    message.className = "assistant-message" + (isUser ? " user" : "");
    message.textContent = text;
    if (linkToContact) {
      const link = document.createElement("a");
      link.href = "contact.html";
      link.textContent = "Accéder à Contact";
      message.append(document.createElement("br"), link);
    }
    log.append(message);
    log.scrollTop = log.scrollHeight;
  }

  function answer(question) {
    addMessage(question, true);
    const normalized = normalize(question);
    const terms = normalized.split(/[^a-z0-9]+/).filter(word => word.length > 2 && !commonWords.has(word));
    let bestAnswer = null;
    let bestScore = 0;
    assistantFaq.forEach(item => {
      const searchable = new Set(normalize(item.question + " " + item.keywords.join(" ")).split(/[^a-z0-9]+/));
      let score = normalized === normalize(item.question) ? 5 : 0;
      terms.forEach(term => {
        if (searchable.has(term) || (term.endsWith("s") && searchable.has(term.slice(0, -1)))) score += 3;
      });
      if (score > bestScore) {
        bestAnswer = item.answer;
        bestScore = score;
      }
    });
    if (bestAnswer && bestScore > 0) addMessage(bestAnswer);
    else addMessage("Je ne sais pas répondre à cette question. Contactez-nous pour en discuter.", false, true);
  }

  assistantTrigger.addEventListener("click", () => {
    assistantPanel.hidden = false;
    assistantTrigger.setAttribute("aria-expanded", "true");
    input.focus();
  });
  function closeAssistant() {
    assistantPanel.hidden = true;
    assistantTrigger.setAttribute("aria-expanded", "false");
    assistantTrigger.focus();
  }
  closeButton.addEventListener("click", closeAssistant);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !assistantPanel.hidden) closeAssistant();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    answer(question);
    input.value = "";
    input.focus();
  });
  suggestions.addEventListener("click", event => {
    const button = event.target.closest("[data-question]");
    if (button) answer(button.dataset.question);
  });
}


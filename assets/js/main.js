// Menu commun, date de pied de page, animation de méthode et préparation des demandes par e-mail.
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    menuToggle.setAttribute("aria-label", expanded ? "Ouvrir le menu" : "Fermer le menu");
    mainNav.classList.toggle("is-open", !expanded);
  });
  mainNav.addEventListener("click", event => {
    if (!event.target.closest("a")) return;
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Ouvrir le menu");
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const motionToggle = document.querySelector("#motion-toggle");
if (motionToggle) {
  const steps = [...document.querySelectorAll(".motion-step")];
  const subtitles = document.querySelector("#motion-subtitles");
  const captions = [
    "Diagnostic : comprendre les forces et les écarts.",
    "Structuration : clarifier le récit et les éléments du dossier.",
    "Mise en relation : préparer des approches cohérentes."
  ];
  let activeStep = 0;
  let timer = null;
  const showStep = index => {
    activeStep = index;
    steps.forEach((step, stepIndex) => step.classList.toggle("active", stepIndex === index));
    subtitles.textContent = captions[index];
  };
  motionToggle.addEventListener("click", () => {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
      motionToggle.textContent = "▶";
      motionToggle.setAttribute("aria-label", "Lire l’animation");
    } else if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      motionToggle.textContent = "Ⅱ";
      motionToggle.setAttribute("aria-label", "Mettre l’animation en pause");
      timer = window.setInterval(() => showStep((activeStep + 1) % steps.length), 2200);
    }
  });
}

const diagnosticEmail = "mohamedtahaguezri@gmail.com";
document.querySelectorAll("[data-diagnostic-form]").forEach(form => {
  form.addEventListener("submit", event => {
    event.preventDefault();

    const formData = new FormData(form);
    const value = name => String(formData.get(name) ?? "").trim();
    const subject = `Demande de diagnostic GUEZ CONSULTING — ${value("company")}`;
    const body = [
      "Bonjour,",
      "",
      "Je souhaite demander un diagnostic auprès de GUEZ CONSULTING.",
      "",
      `Nom : ${value("name")}`,
      `Entreprise : ${value("company")}`,
      `E-mail : ${value("email")}`,
      `Secteur : ${value("sector")}`,
      `Formule souhaitée : ${value("plan")}`,
      `Message : ${value("message")}`,
      `Consentement : ${formData.has("consent") ? "Oui" : "Non"}`
    ].join("\n");
    const mailtoUrl = `mailto:${diagnosticEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const confirmation = form.querySelector("[data-form-status]");
    if (confirmation) {
      confirmation.replaceChildren(
        document.createTextNode("Votre messagerie va s'ouvrir. Cliquez sur Envoyer pour transmettre votre demande. Vous pouvez aussi copier l’adresse : ")
      );
      const emailLink = document.createElement("a");
      emailLink.href = mailtoUrl;
      emailLink.textContent = diagnosticEmail;
      confirmation.append(emailLink, document.createTextNode("."));
      confirmation.focus();
    }
    window.location.href = mailtoUrl;
  });
});


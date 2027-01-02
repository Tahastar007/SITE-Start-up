const documentChecks = [...document.querySelectorAll("[data-document]")];
const progressBar = document.getElementById("document-progress");
const progressOutput = document.getElementById("progress-output");
const resetButton = document.getElementById("reset-checklist");
const storageKey = "guez-consulting-data-room-checklist";

try {
  const savedState = JSON.parse(localStorage.getItem(storageKey) || "[]");
  documentChecks.forEach((checkbox, index) => { checkbox.checked = savedState[index] === true; });
} catch {
  // La checklist reste utilisable si le navigateur bloque le stockage local.
}

function updateProgress() {
  const completed = documentChecks.filter((checkbox) => checkbox.checked).length;
  const total = documentChecks.length;
  const percentage = total ? Math.round((completed / total) * 100) : 0;
  progressBar.max = total || 1;
  progressBar.value = completed;
  document.querySelector('.data-room-progress')?.classList.toggle('is-complete', percentage === 100);
  progressBar.textContent = `${percentage}%`;
  progressOutput.textContent = `${completed} document${completed > 1 ? "s" : ""} coché${completed > 1 ? "s" : ""} sur ${total} · ${percentage} %`;
  try { localStorage.setItem(storageKey, JSON.stringify(documentChecks.map((checkbox) => checkbox.checked))); } catch {}
}

documentChecks.forEach((checkbox) => checkbox.addEventListener("change", updateProgress));
resetButton.addEventListener("click", () => {
  documentChecks.forEach((checkbox) => { checkbox.checked = false; });
  updateProgress();
});
document.getElementById("print-checklist").addEventListener("click", () => window.print());
updateProgress();


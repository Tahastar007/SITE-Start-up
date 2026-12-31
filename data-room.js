const documentChecks = [...document.querySelectorAll("[data-document]")];
const progressBar = document.getElementById("document-progress");
const progressOutput = document.getElementById("progress-output");

function updateProgress() {
  const completed = documentChecks.filter((checkbox) => checkbox.checked).length;
  const total = documentChecks.length;
  const percentage = total ? Math.round((completed / total) * 100) : 0;

  progressBar.max = total || 1;
  progressBar.value = completed;
  progressBar.textContent = `${percentage}%`;
  progressOutput.textContent = `${completed} document${completed > 1 ? "s" : ""} coché${completed > 1 ? "s" : ""} sur ${total} · ${percentage} %`;
}

documentChecks.forEach((checkbox) => checkbox.addEventListener("change", updateProgress));
document.getElementById("print-checklist").addEventListener("click", () => window.print());
updateProgress();

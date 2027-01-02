const simulationForm = document.querySelector("#investment-form");

if (simulationForm) {
  const marketSelect = document.querySelector("#simulation-market");
  const stockGroups = [...document.querySelectorAll("[data-stock-market]")];
  const stockCheckboxes = [...document.querySelectorAll("[data-stock]")];
  const status = document.querySelector("#simulation-status");
  const result = document.querySelector("#simulation-result");
  const placeholder = document.querySelector("#simulation-placeholder");
  const resultRows = document.querySelector("#monthly-results");

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  }

  function showCurrency() {
    const currency = marketSelect.value;
    document.querySelectorAll("[data-currency-label]").forEach(label => {
      label.textContent = currency === "MAD" ? "DH" : "USD";
    });
    stockGroups.forEach(group => {
      group.hidden = group.dataset.stockMarket !== currency;
    });
    hideResults();
    setStatus("Choisissez au moins une action du marché sélectionné et renseignez vos montants.");
  }

  function hideResults() {
    result.hidden = true;
    placeholder.hidden = false;
    resultRows.replaceChildren();
  }

  function moneyFormatter(currency) {
    return new Intl.NumberFormat("fr-MA", {
      style: "currency",
      currency: currency === "MAD" ? "MAD" : "USD",
      maximumFractionDigits: 2
    });
  }

  function formatRate(value) {
    const formatted = new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    }).format(value);
    return `${value > 0 ? "+" : ""}${formatted} %`;
  }

  function validateScenario() {
    const salary = document.querySelector("#monthly-salary").valueAsNumber;
    const budget = document.querySelector("#monthly-budget").valueAsNumber;
    const investment = document.querySelector("#monthly-investment").valueAsNumber;
    const selectedStocks = stockCheckboxes.filter(input =>
      input.checked && input.closest("[data-stock-market]").dataset.stockMarket === marketSelect.value
    );

    if (!simulationForm.checkValidity()) {
      hideResults();
      setStatus("Vérifiez les champs obligatoires et les valeurs saisies.", true);
      return null;
    }
    if (budget + investment > salary) {
      hideResults();
      setStatus("Le montant investi dépasse le revenu restant après votre budget. Ajustez les montants.", true);
      return null;
    }
    if (selectedStocks.length === 0) {
      hideResults();
      setStatus("Choisissez au moins une action dans le marché sélectionné.", true);
      return null;
    }

    return {
      salary,
      budget,
      investment,
      selectedStocks,
      months: Number(document.querySelector("#simulation-horizon").value),
      currency: marketSelect.value
    };
  }

  function addRateScale(cell, rate) {
    const scale = document.createElement("span");
    scale.className = "monthly-rate-scale";
    scale.setAttribute("aria-hidden", "true");
    const zero = document.createElement("span");
    zero.className = "monthly-rate-zero";
    const bar = document.createElement("span");
    bar.className = "monthly-rate-bar";
    const normalized = Math.max(-20, Math.min(20, rate));
    const width = Math.abs(normalized) / 40 * 100;
    bar.style.left = `${normalized < 0 ? 50 - width : 50}%`;
    bar.style.width = `${width}%`;
    if (rate < 0) bar.classList.add("is-negative");
    scale.append(zero, bar);
    cell.append(scale);
  }

  function renderScenario(scenario) {
    const rates = scenario.selectedStocks.map(stock =>
      stock.closest(".simulation-stock").querySelector("[data-stock-rate]").valueAsNumber
    );
    if (rates.some(rate => !Number.isFinite(rate) || rate < -20 || rate > 20)) {
      hideResults();
      setStatus("Saisissez un taux hypothétique compris entre -20 % et +20 % pour chaque action choisie.", true);
      return;
    }

    const monthlyRate = rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
    const formatMoney = moneyFormatter(scenario.currency);
    let balance = 0;
    let contributed = 0;
    const rows = [];

    for (let month = 1; month <= scenario.months; month += 1) {
      contributed += scenario.investment;
      balance = (balance + scenario.investment) * (1 + monthlyRate / 100);
      rows.push({ month, contributed, balance });
    }

    const finalBalance = rows.at(-1).balance;
    const gain = finalBalance - contributed;
    const changePercent = contributed ? (gain / contributed) * 100 : 0;

    document.querySelector("#simulation-month-count").textContent = scenario.months;
    document.querySelector("#simulation-balance").textContent = formatMoney.format(finalBalance);
    document.querySelector("#simulation-total-invested").textContent = formatMoney.format(contributed);
    document.querySelector("#simulation-change").textContent =
      `${formatMoney.format(gain)} (${formatRate(changePercent)})`;
    resultRows.replaceChildren();

    rows.forEach(({ month, contributed: amountInvested, balance: monthBalance }) => {
      const row = document.createElement("tr");
      const monthCell = document.createElement("th");
      monthCell.scope = "row";
      monthCell.textContent = `Mois ${month}`;
      const rateCell = document.createElement("td");
      rateCell.className = "monthly-rate-cell";
      rateCell.append(document.createTextNode(formatRate(monthlyRate)));
      addRateScale(rateCell, monthlyRate);
      const investedCell = document.createElement("td");
      investedCell.textContent = formatMoney.format(amountInvested);
      const balanceCell = document.createElement("td");
      balanceCell.textContent = formatMoney.format(monthBalance);
      row.append(monthCell, rateCell, investedCell, balanceCell);
      resultRows.append(row);
    });

    placeholder.hidden = true;
    result.hidden = false;
    setStatus(
      `Scénario calculé avec ${scenario.selectedStocks.length} action${scenario.selectedStocks.length > 1 ? "s" : ""} et un taux mensuel moyen hypothétique de ${formatRate(monthlyRate)}.`
    );
  }

  function updateScenario() {
    const scenario = validateScenario();
    if (scenario) renderScenario(scenario);
  }

  marketSelect.addEventListener("change", showCurrency);
  simulationForm.addEventListener("input", updateScenario);
  simulationForm.addEventListener("change", updateScenario);
  simulationForm.addEventListener("submit", event => {
    event.preventDefault();
    const scenario = validateScenario();
    if (scenario) renderScenario(scenario);
  });
  simulationForm.addEventListener("reset", () => {
    window.setTimeout(() => {
      showCurrency();
      hideResults();
      setStatus("Saisissez vos montants et choisissez au moins une action pour afficher la simulation.");
    });
  });

  showCurrency();
}


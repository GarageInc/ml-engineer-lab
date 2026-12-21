// A predicted duration becomes a yes/no decision at the selected cutoff.
async function initThreshold(panel) {
  const status = panel.querySelector("output");
  const slider = panel.querySelector("input");
  const fields = Object.fromEntries(
    Array.from(panel.querySelectorAll("[data-metric]"), (el) => [
      el.dataset.metric,
      el,
    ]),
  );
  try {
    const response = await fetch("./taxi-validation.json");
    if (!response.ok) throw new Error("Unavailable validation data");
    const rows = await response.json();
    if (!panel.isConnected) return;
    const percent = (part, total) =>
      total ? Math.round((100 * part) / total) + "%" : "—";
    function update() {
      const cutoff = Number(slider.value);
      const cells = { tp: 0, fp: 0, fn: 0, tn: 0 };
      for (const [prediction, longRide] of rows) {
        if (prediction >= cutoff) cells[longRide ? "tp" : "fp"]++;
        else cells[longRide ? "fn" : "tn"]++;
      }
      for (const [name, value] of Object.entries(cells))
        fields[name].textContent = value;
      fields.precision.textContent = percent(cells.tp, cells.tp + cells.fp);
      fields.recall.textContent = percent(cells.tp, cells.tp + cells.fn);
      status.textContent = cutoff + t(" мин");
    }
    slider.disabled = false;
    slider.oninput = update;
    update();
  } catch {
    status.textContent = t("Не удалось загрузить данные. Обновите страницу.");
  }
}

// Draw an illustrative loss surface. Its height and the optimization trail use the same function.
function drawTerrain(canvas) {
  const { width: w, height: h } = canvas.getBoundingClientRect();
  if (!w || !h) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  const scale = Math.min(w * 0.36, h * 0.65);
  const loss = (x, y) =>
    0.14 * (x * x + y * y) +
    0.52 * (Math.sin(2.5 * x + 0.3) * Math.cos(1.9 * y - 0.2) + 1);
  const proj = (x, y) => [
    w * 0.5 + (x - y * 0.72) * scale * 0.9,
    h * 0.58 + (x * 0.36 + y * 0.52) * scale * 0.9 - loss(x, y) * scale * 0.64,
  ];
  // Draw quadrilaterals back-to-front so the front slope hides the far side.
  const n = 38;
  for (let sum = 0; sum <= 2 * n - 2; sum++)
    for (let i = 0; i < n; i++) {
      const j = sum - i;
      if (j < 0 || j >= n) continue;
      const x = (i * 3) / n - 1.5,
        y = (j * 3) / n - 1.5,
        step = 3 / n;
      const points = [
        [x, y],
        [x + step, y],
        [x + step, y + step],
        [x, y + step],
      ].map((p) => proj(...p));
      const z = loss(x, y);
      ctx.beginPath();
      points.forEach(([u, v], idx) =>
        idx ? ctx.lineTo(u, v) : ctx.moveTo(u, v),
      );
      ctx.closePath();
      ctx.fillStyle = "hsl(" + (252 + z * 7) + " 49% " + (39 + z * 13) + "%)";
      ctx.fill();
      ctx.strokeStyle = "rgba(224,204,255,.68)";
      ctx.lineWidth = 0.65;
      ctx.stroke();
    }
  let x = 0.69,
    y = 0.48,
    trail = [];
  for (let k = 0; k < 14; k++) {
    trail.push(proj(x, y));
    let dx = (loss(x + 0.001, y) - loss(x - 0.001, y)) / 0.002,
      dy = (loss(x, y + 0.001) - loss(x, y - 0.001)) / 0.002;
    x -= 0.14 * dx;
    y -= 0.14 * dy;
  }
  ctx.strokeStyle = "#faffad";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  trail.forEach(([u, v], i) => (i ? ctx.lineTo(u, v) : ctx.moveTo(u, v)));
  ctx.stroke();
  for (const i of [0, 5, trail.length - 1]) {
    ctx.beginPath();
    ctx.arc(...trail[i], i === 0 ? 4 : 3, 0, Math.PI * 2);
    ctx.fillStyle = "#efffa3";
    ctx.fill();
  }
}
let pointsPromise;
function loadPoints() {
  if (!pointsPromise)
    pointsPromise = fetch("./observations.json")
      .then((r) => {
        if (!r.ok) throw Error("data");
        return r.json();
      })
      .catch((e) => {
        pointsPromise = null;
        throw e;
      });
  return pointsPromise;
}
async function initRegression(container) {
  const controls = container.querySelectorAll("select, [data-steps]");
  controls.forEach((control) => {
    control.disabled = true;
  });
  let rows;
  try {
    rows = await loadPoints();
  } catch {
    container.querySelector(".lab-output").textContent =
      t("Не удалось загрузить данные. Обновите страницу, чтобы повторить.");
    return;
  }
  if (!container.isConnected) return;
  controls.forEach((control) => {
    control.disabled = false;
  });
  const train = rows.filter((_, i) => i % 5 !== 0),
    val = rows.filter((_, i) => i % 5 === 0);
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  const mx = mean(train.map((r) => r[0])),
    sx = Math.sqrt(mean(train.map((r) => (r[0] - mx) ** 2))),
    meanY = mean(train.map((r) => r[1]));
  const slopeInit = 0;
  let slope = slopeInit,
    steps = 0;
  const predict = (x) => meanY + (slope * (x - mx)) / sx;
  const rate = container.querySelector("select"),
    canvas = container.querySelector("canvas");
  const draw = () => {
    if (!canvas.isConnected) return;
    const { width: w, height: h } = canvas.getBoundingClientRect();
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    const ctx = canvas.getContext("2d");
    ctx.scale(ratio, ratio);
    const left = 40,
      bottom = h - 32,
      top = 18,
      right = w - 12;
    const x = (v) => left + ((v - 15) / 30) * (right - left),
      y = (v) => bottom - (v / 370) * (bottom - top);
    ctx.font = "12px system-ui";
    ctx.fillStyle = "#65677b";
    ctx.strokeStyle = "#e6e7f0";
    ctx.lineWidth = 1;
    for (let v = 0; v <= 350; v += 50) {
      ctx.beginPath();
      ctx.moveTo(left, y(v));
      ctx.lineTo(right, y(v));
      ctx.stroke();
      ctx.fillText(v, 4, y(v) + 4);
    }
    for (let v = 15; v <= 45; v += 5) ctx.fillText(v, x(v) - 6, bottom + 17);
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();
    for (const [set, color] of [
      [train, "#9278db77"],
      [val, "#22867899"],
    ]) {
      ctx.fillStyle = color;
      for (const [a, b] of set) {
        ctx.beginPath();
        ctx.arc(x(a), y(b), 2.6, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    ctx.strokeStyle = "#4d2d9d";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x(15), y(predict(15)));
    ctx.lineTo(x(45), y(predict(45)));
    ctx.stroke();
    ctx.restore();
    container.querySelector("[data-result=epoch]").textContent = steps;
    container.querySelector("[data-result=rmse]").textContent = Math.sqrt(
      mean(train.map(([a, b]) => (predict(a) - b) ** 2)),
    ).toFixed(1);
    container.querySelector("[data-result=mae]").textContent = mean(
      val.map(([a, b]) => Math.abs(predict(a) - b)),
    ).toFixed(1);
    container.querySelector("[data-result=slope]").textContent =
      slope.toFixed(2);
  };
  container.querySelectorAll("[data-steps]").forEach(
    (b) =>
      (b.onclick = () => {
        const count = Number(b.dataset.steps);
        if (count === 0) {
          steps = 0;
          slope = slopeInit;
        } else
          for (let i = 0; i < count; i++) {
            const grad =
              2 *
              mean(train.map(([a, b]) => ((predict(a) - b) * (a - mx)) / sx));
            slope -= Number(rate.value) * grad;
            steps++;
          }
        draw();
      }),
  );
  container.querySelector(".lab-output").textContent =
    t("Обучение: ") +
    train.length +
    t(" · Проверка: ") +
    val.length +
    t(" (каждая пятая строка).");
  draw();
  return draw;
}

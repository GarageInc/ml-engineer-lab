"use strict";
const shapes = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  book: '<path d="M3 4.5c3-1 6-.5 9 1.2 3-1.7 6-2.2 9-1.2v14c-3-1-6-.5-9 1.2-3-1.7-6-2.2-9-1.2zM12 6v13"/>',
  flask: '<path d="M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10"/>',
  box: '<path d="m12 2 9 5v10l-9 5-9-5V7zm0 10 9-5m-9 5L3 7m9 5v10M7.5 4.5l9 5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  play: '<path d="m7 4 12 8-12 8z" fill="currentColor" stroke="none"/>',
  data: '<ellipse cx="12" cy="5.5" rx="8" ry="3.5"/><path d="M4 6v12c0 4.5 16 4.5 16 0V6M4 12c0 4.5 16 4.5 16 0"/>',
  split:
    '<path d="M6 3v5c0 5 12 3 12 8v5M6 12v9"/><circle cx="6" cy="3" r="2"/><circle cx="18" cy="21" r="2"/>',
  trend: '<path d="M3 4v16h18M6 15l5-6 4 3 5-7"/>',
  tree: '<path d="M12 6v6H5v6m7-6h7v6"/><rect x="9" y="2" width="6" height="4" rx="1"/><rect x="2" y="18" width="6" height="4" rx="1"/><rect x="16" y="18" width="6" height="4" rx="1"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  cloud:
    '<path d="M5 17a4 4 0 0 1 0-8 7 7 0 0 1 13-2 5 5 0 0 1 0 10M12 21V11m-3 3 3-3 3 3"/>',
  pulse: '<path d="M2 12h5l3-8 4 16 3-8h5"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
};
const icon = (k) =>
  '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">' +
  (shapes[k] || shapes.book) +
  "</svg>";
const e = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const termHints = [
  [
    "learning rate",
    t("Доля поправки, которую добавляют к текущему прогнозу. Меньше число — осторожнее шаг."),
  ],
  [
    "learning_rate",
    t("Доля поправки, которую добавляют к текущему прогнозу. Меньше число — осторожнее шаг."),
  ],
  [
    "StandardScaler",
    t("Запоминает среднее и разброс признаков на обучении и так же сдвигает новые строки."),
  ],
  [
    "DummyRegressor",
    t("Модель-константа. Со стратегией median всегда возвращает середину обучающих ответов."),
  ],
  [
    "HistGradientBoostingRegressor",
    t("Несколько деревьев подряд: каждое следующее поправляет ошибку предыдущих."),
  ],
  [
    "MAE",
    t("Средняя абсолютная ошибка: сумма промахов без знака, делённая на число строк."),
  ],
  [
    "RMSE",
    t("Корень из среднего квадрата ошибки. Крупный промах влияет сильнее, чем в средней абсолютной ошибке."),
  ],
  [
    "baseline",
    t("Простая догадка для сравнения. Обычно это середина ответов на обучении."),
  ],
  [
    t("Признак"),
    t("Число, которое уже известно в момент прогноза."),
  ],
  [
    "Train",
    t("Строки, на которых правило подбирают."),
  ],
  [
    "Test",
    t("Строки, которые смотрят один раз, когда правило уже выбрано."),
  ],
  [
    "Pipeline",
    t("Преобразование признаков и модель обучаются вместе и только на разрешённых строках."),
  ],
  ["Ridge", t("Линейная модель со штрафом за слишком большие веса.")],
  [
    "validation",
    t("Строки, на которых сравнивают варианты и выбирают один. Веса на них не подбирают."),
  ],
  [
    t("фолд"),
    t("Кусок данных, который по очереди служит проверкой внутри обучающей части."),
  ],
  [
    t("утечк"),
    t("В обучение попало то, чего в момент прогноза ещё не существовало."),
  ],
  [
    t("сигмоид"),
    t("Кривая, которая превращает любое число в значение от 0 до 1."),
  ],
  [
    t("остатк"),
    t("Ответ минус текущий прогноз. Следующее дерево учится угадывать эту разницу."),
  ],
  [
    "TF-IDF",
    t("Числовой способ записать текст через частоты слов и пар слов."),
  ],
  [
    t("логистическ"),
    t("Линейная модель для класса. Её ответ можно читать как оценку в пользу одного из классов."),
  ],
  [
    t("стратифицир"),
    t("При разбиении в каждой части сохраняют примерно ту же долю классов, что и во всей выборке."),
  ],
  [
    "macro-F1",
    t("Среднее F1 по классам, где каждый класс весит одинаково."),
  ],
  [
    "SVM",
    t("Классификатор, который ищет границу с наибольшим зазором между классами."),
  ],
  [
    "MiniLM",
    t("Готовая модель, которая переводит текст в вектор смысла."),
  ],
  [
    "bert-tiny",
    t("Маленькая готовая языковая модель. Её можно дообучить на своей задаче."),
  ],
  [
    "seed",
    t("Число, которое фиксирует случайное разбиение и делает повтор запуска таким же."),
  ],
  [
    t("дообуч"),
    t("Готовую модель продолжают учить на своих примерах, а не собирают с нуля."),
  ],
];
function russianStem(word) {
  if (word.length < 6 || !/[А-Яа-яЁё]/.test(word)) return word;
  return word.slice(0, -1);
}
function termPattern(word) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (/^[\x00-\x7F]+$/.test(word))
    return new RegExp("(?<![A-Za-z0-9_.])" + escaped + "(?![A-Za-z0-9_.])", "i");
  if (/[\u4e00-\u9fff]/.test(word)) return new RegExp(escaped);
  const parts = word.split(/\s+/).map((part, index, all) => {
    const piece = index === all.length - 1 ? russianStem(part) : part;
    return piece.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  });
  parts[parts.length - 1] += "[\\p{L}]*";
  return new RegExp("(?<![\\p{L}])" + parts.join("\\s+"), "iu");
}
function termCatalog() {
  const entries = [];
  const add = (word, tip) => {
    const clean = String(word || "").trim();
    if (clean.length < 2 || !tip) return;
    entries.push([clean, tip]);
  };
  for (const [word, tip] of termHints) add(word, tip);
  for (const group of glossary) {
    for (const term of group.terms) {
      add(term.name, term.meaning);
      for (const alias of String(term.also || "").split(/[,;/]/)) add(alias, term.meaning);
    }
  }
  const seen = new Set();
  return entries
    .filter(([word]) => {
      const key = word.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b[0].length - a[0].length);
}
function hintText(raw, seen) {
  let html = e(raw);
  for (const [word, tip] of termHints) {
    const key = word.toLowerCase();
    if (seen.has(key)) continue;
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const latin = /^[\x00-\x7F]+$/.test(word);
    const han = /[\u4e00-\u9fff]/.test(word);
    const re = latin
      ? new RegExp("(?<![A-Za-z])" + escaped + "(?![A-Za-z])", "i")
      : han
        ? new RegExp(escaped)
        : new RegExp(escaped + "[\\p{L}]*", "iu");
    const found = html.match(re);
    if (!found) continue;
    seen.add(key);
    html =
      html.slice(0, found.index) +
      '<abbr class="term" tabindex="0" data-tip="' +
      e(tip) +
      '">' +
      found[0] +
      "</abbr>" +
      html.slice(found.index + found[0].length);
  }
  return html;
}
function bindTerms(root) {
  let tip = document.querySelector("#term-tip");
  if (!tip) {
    tip = document.createElement("div");
    tip.id = "term-tip";
    tip.hidden = true;
    tip.setAttribute("role", "tooltip");
    document.body.append(tip);
  }
  const hide = () => {
    tip.hidden = true;
  };
  const show = (el) => {
    tip.textContent = el.dataset.tip || "";
    tip.hidden = false;
    const box = el.getBoundingClientRect();
    const pad = 8;
    tip.style.left = "0px";
    tip.style.top = "0px";
    let left = box.left;
    let top = box.bottom + 6;
    if (left + tip.offsetWidth > innerWidth - pad)
      left = innerWidth - tip.offsetWidth - pad;
    if (left < pad) left = pad;
    if (top + tip.offsetHeight > innerHeight - pad)
      top = box.top - tip.offsetHeight - 6;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  };
  root.querySelectorAll("abbr.term").forEach((el) => {
    if (el.dataset.bound) return;
    el.dataset.bound = "1";
    el.addEventListener("mouseenter", () => show(el));
    el.addEventListener("mouseleave", hide);
    el.addEventListener("focus", () => show(el));
    el.addEventListener("blur", hide);
    el.addEventListener("click", () => show(el));
  });
}
function markTerms(root) {
  if (!root) return;
  const seen = new Set(
    [...root.querySelectorAll("abbr.term")].map(
      (el) => el.dataset.term || el.textContent.toLowerCase(),
    ),
  );
  for (const [word, tip] of termCatalog()) {
    const key = word.toLowerCase();
    if (seen.has(key)) continue;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    let marked = false;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (
        !parent ||
        parent.closest("pre, code, script, style, abbr.term, textarea, #term-tip, .glossary-term h3, .glossary-also")
      )
        continue;
      const found = node.nodeValue.match(termPattern(word));
      if (!found) continue;
      const range = document.createRange();
      range.setStart(node, found.index);
      range.setEnd(node, found.index + found[0].length);
      const abbr = document.createElement("abbr");
      abbr.className = "term";
      abbr.tabIndex = 0;
      abbr.dataset.tip = tip;
      abbr.dataset.term = key;
      range.surroundContents(abbr);
      seen.add(key);
      marked = true;
      break;
    }
    if (marked) seen.add(key);
  }
  bindTerms(root);
}
let markingTerms = false;
const termObserver = new MutationObserver(() => {
  if (markingTerms) return;
  markingTerms = true;
  markTerms(view);
  markingTerms = false;
});
function renderTable(table) {
  return (
    '<div class="table-scroll"><table class="lesson-table"><caption>' +
    e(table.caption) +
    "</caption><thead><tr>" +
    table.headers.map((cell) => "<th>" + e(cell) + "</th>").join("") +
    "</tr></thead><tbody>" +
    table.rows
      .map(
        (row) =>
          "<tr>" + row.map((cell) => "<td>" + e(cell) + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
const moduleIcons = [
  "list",
  "target",
  "data",
  "split",
  "trend",
  "tree",
  "layers",
  "cloud",
  "pulse",
];
const colors = ["lilac", "mint", "amber", "blue"];
const stages = [t("Разбор"), t("Тренажёр I"), t("Тренажёр II"), t("Практика"), t("Проверка")];
const key = "gradient-ml-course-v2";
const legacyKey = "gradient-ml-course-v1";
let state = { done: {}, notes: {}, quiz: {}, last: [0, 0] };
function shiftMap(obj) {
  const out = {};
  if (!obj || typeof obj !== "object") return out;
  for (const [k, v] of Object.entries(obj)) {
    const parts = k.split("-");
    if (parts.length === 2 && parts.every((part) => /^\d+$/.test(part)))
      out[Number(parts[0]) + 1 + "-" + parts[1]] = v;
    else if (/^\d+$/.test(k)) out[String(Number(k) + 1)] = v;
  }
  return out;
}
try {
  const current = JSON.parse(localStorage.getItem(key));
  const legacy = JSON.parse(localStorage.getItem(legacyKey));
  const prior =
    current && typeof current === "object"
      ? current
      : legacy && typeof legacy === "object"
        ? {
            done: shiftMap(legacy.done),
            notes: shiftMap(legacy.notes),
            quiz: shiftMap(legacy.quiz),
            last: Array.isArray(legacy.last)
              ? [Number(legacy.last[0]) + 1, legacy.last[1]]
              : [0, 0],
          }
        : null;
  if (prior)
    for (const k of Object.keys(state))
      if (prior[k] && typeof prior[k] === "object") state[k] = prior[k];
  if (!current && prior)
    localStorage.setItem(key, JSON.stringify(state));
} catch {}
function save(section, item) {
  try {
    const stored = JSON.parse(localStorage.getItem(key)) || {};
    // Another tab may have completed an exercise since this page opened.
    for (const field of ["done", "notes", "quiz"]) {
      const change = field === section ? { [item]: state[field][item] } : {};
      state[field] = { ...state[field], ...stored[field], ...change };
    }
    if (section !== "last" && Array.isArray(stored.last))
      state.last = stored.last;
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    document.querySelector("#save-warning").hidden = false;
  }
}
const id = (m, s) => m + "-" + s;
const done = (m, s) => state.done[id(m, s)] === true;
const count = (m) => stages.filter((_, s) => done(m, s)).length;
const total = () => course.reduce((sum, _, m) => sum + count(m), 0);
const max = course.length * stages.length;
const link = (m, s = 0) => "#lesson/" + (m + 1) + "/" + (s + 1);
const nextStage = (m) => {
  const s = stages.findIndex((_, i) => !done(m, i));
  return s < 0 ? 0 : s;
};
const coreDone = () => course.every((_, m) => count(m) === stages.length);
function resume() {
  if (count(0) < stages.length) return [0, nextStage(0)];
  let [m, s] = Array.isArray(state.last) ? state.last : [0, 0];
  if (!course[m] || !stages[s]) return [0, 0];
  if (!done(m, s)) return [m, s];
  for (let i = 0; i < course.length; i++) {
    let n = (m + i) % course.length;
    if (count(n) < stages.length) return [n, nextStage(n)];
  }
  return [0, 0];
}
function mark(m, s) {
  state.done[id(m, s)] = true;
  save("done", id(m, s));
}
const tile = (glyph, color) =>
  '<span class="icon-tile ' + color + '">' + icon(glyph) + "</span>";
function row(m, full = false) {
  const c = course[m],
    n = count(m);
  return (
    '<a class="module-row" href="' +
    link(m, nextStage(m)) +
    '">' +
    tile(moduleIcons[m], colors[m % 4]) +
    '<div class="row-text"><strong class="row-title">' +
    e(c.title) +
    "</strong>" +
    (full ? "<p>" + e(c.subtitle) + "</p>" : "") +
    t('<div class="row-meta">Модуль ') +
    String(m + 1).padStart(2, "0") +
    " · " +
    e(c.duration) +
    " · " +
    (n === 5 ? t("Завершён") : n ? n + t("/5 этапов") : t("5 этапов")) +
    '</div></div><span class="row-play">' +
    icon(n === 5 ? "check" : "play") +
    "</span></a>"
  );
}
function progress() {
  const finished = total(),
    per = Math.round((finished / max) * 100);
  return (
    t('<section class="panel progress-card"><h2>Ваш прогресс</h2><div class="progress-num">') +
    per +
    t('%</div><div class="bar" role="progressbar" aria-label="Завершённые этапы" aria-valuenow="') +
    per +
    '" aria-valuemin="0" aria-valuemax="100"><i style="width:' +
    per +
    '%"></i></div><p>' +
    finished +
    t(" из ") +
    max +
    t(" этапов · ") +
    course.filter((_, m) => count(m) === 5).length +
    t(" из ") +
    course.length +
    t(" модулей</p></section>")
  );
}
const pagehead = (sup, title, sub) =>
  '<div class="pagehead"><span class="overline">' +
  sup +
  "</span><h1>" +
  title +
  "</h1><p>" +
  sub +
  "</p></div>";
const view = document.querySelector("#view");
let resizeObserver;
function observe(el, fn) {
  resizeObserver?.disconnect();
  resizeObserver = new ResizeObserver(fn);
  resizeObserver.observe(el);
}
function home() {
  let [m, s] = resume();
  view.replaceChildren(
    document.querySelector("#hero-template").content.cloneNode(true),
  );
  document.querySelector("#continue").href =
    total() === max ? "#projects" : link(m, s);
  document.querySelector("#continue-label").textContent =
    total() === max ? t("К проектам") : t("Сегодня: ") + course[m].title;
  const trainerCount = workshops.reduce((sum, pack) => sum + pack.length, 0);
  view.insertAdjacentHTML(
    "beforeend",
    '<div class="stats">' +
      [
        ["book", "lilac", String(course.length), t("учебных модулей")],
        ["flask", "mint", String(trainerCount), t("тренажёров")],
        ["box", "amber", "4", t("проекта до конца модулей")],
      ]
        .map(
          ([k, c, n, t]) =>
            '<div class="stat">' +
            tile(k, c) +
            "<div><b>" +
            n +
            "</b><small>" +
            t +
            "</small></div></div>",
        )
        .join("") +
      t('</div><div class="overview-grid"><section class="panel"><div class="sectionhead"><h2>Программа курса</h2><a class="textlink" href="#modules">Все модули</a></div><div class="module-list">') +
      course
        .slice(0, 4)
        .map((_, i) => row(i))
        .join("") +
      '</div></section><aside class="rail">' +
      progress() +
      t('<section class="panel profile-card"><div class="overline">Ваша база</div><h2>Из backend в ML</h2><p>В Trady вы индексировали 65 000 активно торгующих кошельков и считали им PnL. В Trady и Shogun исполнение сделки сократили с 1,5 с до 100-200 мс. Здесь тот же опыт пригодится для признаков на момент решения, временного разбиения и мониторинга модели.</p><p><a class="textlink" href="#trading">Что ещё нужно в торговых системах</a></p><p><a class="textlink" href="#tune">Сравнить дообучение и другие способы</a></p><p><a class="textlink" href="#kaggle">Подготовиться к Kaggle</a></p><div class="chips"><span>Rust</span><span>TypeScript</span><span>ClickHouse</span></div></section></aside></div>'),
  );
  view.insertAdjacentHTML(
    "beforeend",
    (coreDone()
      ? t('<section class="panel graduation"><h2>После основных модулей</h2><div class="bank-grid"><a class="textlink" href="#projects">Шесть проектов на реальных данных</a><a class="textlink" href="#interview">Пробное интервью по пяти темам</a><a class="textlink" href="#models">Готовые модели и рецепты запуска</a></div></section>')
      : t('<section class="panel"><h2>Пока закрыто</h2><p>Собеседование, каталог моделей, распознавание цифр и рекомендации откроются после всех модулей. Сегодняшний шаг — кнопка вверху.</p></section>')),
  );
  const c = document.querySelector("#terrain");
  observe(c, () => drawTerrain(c));
  drawTerrain(c);
}
function renderGlossary() {
  const query = "";
  view.innerHTML =
    pagehead(
      t("Справочник"),
      t("Словарь ML"),
      t("Термины курса простыми словами. У каждого есть пример из обычной жизни, чтобы формула не оставалась только формулой."),
    ) +
    t('<label class="glossary-search">Найти термин<input id="glossary-query" type="search" autocomplete="off" placeholder="математическое ожидание, MAE, утечка" /></label>') +
    '<div id="glossary-list"></div>';
  const input = document.querySelector("#glossary-query");
  const paint = (value) => {
    const needle = value.trim().toLowerCase();
    const groups = glossary
      .map((group) => {
        const terms = group.terms.filter((term) =>
          [term.name, term.also, term.meaning, term.example]
            .join(" ")
            .toLowerCase()
            .includes(needle),
        );
        if (!terms.length) return "";
        return (
          '<section class="panel glossary-group"><h2>' +
          e(group.title) +
          "</h2>" +
          terms
            .map(
              (term) =>
                '<article class="glossary-term"><h3>' +
                e(term.name) +
                '</h3><p class="glossary-also">' +
                e(term.also) +
                "</p><p>" +
                e(term.meaning) +
                t('</p><p class="glossary-example"><b>Из жизни.</b> ') +
                e(term.example) +
                "</p></article>",
            )
            .join("") +
          "</section>"
        );
      })
      .join("");
    document.querySelector("#glossary-list").innerHTML =
      groups ||
      t('<section class="panel"><p>Такого термина в словаре нет. Попробуйте другое слово.</p></section>');
  };
  paint(query);
  input.addEventListener("input", () => paint(input.value));
}
function renderTrading() {
  const list = (items) =>
    "<ul>" + items.map((item) => "<li>" + e(item) + "</li>").join("") + "</ul>";
  view.innerHTML =
    pagehead(
      t("После общей базы"),
      t("ML в торговых системах"),
      t("Девять модулей дают общий контракт модели. Ниже то, чего этому контракту ещё не хватает рядом со сделкой, и где в такой системе появляются или теряются деньги."),
    ) +
    t('<section class="panel"><h2>Что курс уже закрывает</h2>') +
    list(tradingGuide.already) +
    t('<p><a class="textlink" href="#glossary">Торговые слова лежат в словаре</a></p></section>') +
    t('<section class="panel"><h2>Что ещё нужно ML-инженеру</h2>') +
    tradingGuide.needed
      .map(
        (item) =>
          "<h3>" + e(item.title) + "</h3><p>" + e(item.body) + "</p>",
      )
      .join("") +
    "</section>" +
    t('<section class="panel"><h2>Где здесь деньги</h2><p>Модель полезна там, где заранее нужно угадать число, класс или порядок разбора. Ниже места, где система зарабатывает или теряет, и что из этого можно отдать модели.</p>') +
    tradingGuide.money
      .map(
        (item) =>
          "<h3>" +
          e(item.title) +
          "</h3><p>" +
          e(item.body) +
          t("</p><p><b>Что может ML.</b> ") +
          e(item.ml) +
          "</p>",
      )
      .join("") +
    "</section>" +
    t('<section class="panel"><h2>Как дообучить модель с Hugging Face</h2><p>') +
    e(tradingGuide.tune.intro) +
    "</p><p>" +
    e(tradingGuide.tune.data) +
    "</p>" +
    tradingGuide.tune.variants
      .map(
        (item) =>
          "<h3>" +
          e(item.title) +
          "</h3><p>" +
          e(item.how) +
          t("</p><p><b>Что можно получить.</b> ") +
          e(item.get) +
          t("</p><p><b>Цена способа.</b> ") +
          e(item.cost) +
          "</p>",
      )
      .join("") +
    t("<h3>Что из этого можно получить на торговых данных</h3>") +
    list(tradingGuide.tune.outcomes) +
    t("<h3>Чего дообучение само не даёт</h3>") +
    list(tradingGuide.tune.limits) +
    t('<p><a class="textlink" href="#tune">Пройти сравнение способов на учебной задаче</a></p>') +
    "</section>" +
    t('<section class="panel"><h2>С чего начать с текущей базой</h2>') +
    list(tradingGuide.next) +
    t("<h2>Чего не обещать</h2>") +
    list(tradingGuide.avoid) +
    "</section>";
}
function renderTune() {
  const list = (items) =>
    "<ul>" + items.map((item) => "<li>" + e(item) + "</li>").join("") + "</ul>";
  const table =
    t('<div class="table-scroll"><table class="lesson-table"><caption>Измеренный запуск на отложенных SMS. F1, precision и recall считаются для класса spam.</caption><thead><tr>') +
    tuneGuide.columns.map((name) => "<th>" + e(name) + "</th>").join("") +
    "</tr></thead><tbody>" +
    tuneGuide.rows
      .map(
        (row) =>
          "<tr>" +
          row.map((cell, index) => (index ? "<td>" + e(cell) + "</td>" : "<th>" + e(cell) + "</th>")).join("") +
          "</tr>",
      )
      .join("") +
    "</tbody></table></div>";
  view.innerHTML =
    pagehead(
      t("Практика на тексте"),
      t("Дообучение и другие способы"),
      t("Сравните fine-tuning с более дешёвыми способами на одной задаче. Сначала метод, потом измеренное число, потом свой вывод."),
    ) +
    t('<section class="panel"><h2>Зачем сравнивать несколько способов</h2><p>') +
    e(tuneGuide.intro) +
    "</p><p>" +
    e(tuneGuide.task) +
    "</p><p>" +
    e(tuneGuide.split) +
    "</p></section>" +
    t('<section class="panel"><h2>Способы</h2>') +
    tuneGuide.methods
      .map(
        (item) =>
          "<h3>" +
          e(item.title) +
          "</h3><p>" +
          e(item.how) +
          t("</p><p><b>Что можно получить.</b> ") +
          e(item.get) +
          t("</p><p><b>Цена способа.</b> ") +
          e(item.cost) +
          "</p>",
      )
      .join("") +
    "</section>" +
    t('<section class="panel"><h2>Что получилось на этом запуске</h2>') +
    table +
    list(tuneGuide.reading) +
    t('<p><a class="textlink" href="#projects">Скачать проект и повторить запуск</a></p></section>') +
    t('<section class="panel"><h2>Проверьте себя</h2><div id="tune-practice"></div></section>') +
    t('<section class="panel"><h2>Чего этот опыт не показывает</h2>') +
    list(tuneGuide.limits) +
    "</section>";
  const host = document.querySelector("#tune-practice");
  tuneGuide.practice.forEach((item, index) => {
    const box = document.createElement("div");
    box.className = "quiz";
    box.innerHTML =
      "<h3>" +
      e(item.prompt) +
      '</h3><div class="answers">' +
      item.options
        .map(
          (option, optionIndex) =>
            '<button type="button" class="answer" data-answer="' +
            optionIndex +
            '">' +
            e(option) +
            "</button>",
        )
        .join("") +
      '</div><div class="feedback" hidden></div>';
    const reply = box.querySelector(".feedback");
    box.querySelectorAll(".answer").forEach((button) => {
      button.onclick = () => {
        const chosen = Number(button.dataset.answer);
        box.querySelectorAll(".answer").forEach((other) => {
          other.setAttribute("aria-pressed", Number(other.dataset.answer) === chosen);
        });
        reply.hidden = false;
        reply.textContent =
          (chosen === item.correct ? t("Верно. ") : t("Попробуйте ещё раз. ")) + item.explanation;
      };
    });
    box.dataset.step = String(index + 1);
    host.append(box);
  });
}
function renderKaggle() {
  const list = (items) =>
    "<ul>" + items.map((item) => "<li>" + e(item) + "</li>").join("") + "</ul>";
  const cards = (items) =>
    items
      .map((item) => "<h3>" + e(item.title) + "</h3><p>" + e(item.body) + "</p>")
      .join("");
  view.innerHTML =
    pagehead(
      t("Площадка и сдача работы"),
      t("Kaggle"),
      t("Разберите, как устроены соревнование, блокнот и файл ответа. Сначала локальная репетиция, потом настоящее Getting Started."),
    ) +
    t('<section class="panel"><h2>Что есть на Kaggle</h2><p>') +
    e(kaggleGuide.intro) +
    "</p>" +
    cards(kaggleGuide.platform) +
    t('<p><a class="textlink" href="https://www.kaggle.com/docs/competitions" target="_blank" rel="noopener noreferrer">Документация соревнований</a></p></section>') +
    t('<section class="panel"><h2>Файлы соревнования</h2>') +
    list(kaggleGuide.files) +
    "</section>" +
    t('<section class="panel"><h2>Два способа сдачи</h2>') +
    cards(kaggleGuide.competitions) +
    "</section>" +
    t('<section class="panel"><h2>Публичная и закрытая таблица</h2>') +
    list(kaggleGuide.board) +
    "</section>" +
    t('<section class="panel"><h2>Блокнот, данные и GPU</h2>') +
    list(kaggleGuide.notebook) +
    t('<p><a class="textlink" href="https://www.kaggle.com/docs/notebooks" target="_blank" rel="noopener noreferrer">Документация блокнотов</a></p></section>') +
    t('<section class="panel"><h2>Командная строка и токен</h2>') +
    list(kaggleGuide.cli) +
    t('<p><a class="textlink" href="https://www.kaggle.com/docs/api" target="_blank" rel="noopener noreferrer">Документация API</a></p></section>') +
    t('<section class="panel"><h2>Что из курса уже нужно на Kaggle</h2>') +
    list(kaggleGuide.course) +
    "</section>" +
    t('<section class="panel"><h2>Измеренная репетиция</h2>') +
    list(kaggleGuide.measured) +
    t('<p><a class="textlink" href="#projects">Скачать репетицию и повторить запуск</a></p></section>') +
    t('<section class="panel"><h2>Соберите короткий файл ответа</h2><p>Четыре настоящих SMS из учебного теста. Метки здесь открыты, потому что это проверка формата, а не соревнование.</p><div class="kaggle-drill" id="kaggle-drill"></div><button class="btn" type="button" id="kaggle-check">Проверить файл</button><p class="feedback" id="kaggle-feedback" hidden></p></section>') +
    t('<section class="panel"><h2>Проверьте себя</h2><div id="kaggle-practice"></div></section>') +
    t('<section class="panel"><h2>Первые шаги на самой площадке</h2>') +
    list(kaggleGuide.next) +
    t('<p><a class="textlink" href="https://www.kaggle.com/competitions/titanic" target="_blank" rel="noopener noreferrer">Titanic</a> · <a class="textlink" href="https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques" target="_blank" rel="noopener noreferrer">House Prices</a> · <a class="textlink" href="https://www.kaggle.com/competitions/digit-recognizer" target="_blank" rel="noopener noreferrer">Digit Recognizer</a></p>') +
    t("<h2>Чего этот раздел не делает</h2>") +
    list(kaggleGuide.limits) +
    "</section>";
  const drill = document.querySelector("#kaggle-drill");
  kaggleGuide.drill.forEach((row) => {
    const label = document.createElement("label");
    label.innerHTML =
      "<span><b>Id " +
      e(row.id) +
      ".</b> " +
      e(row.text) +
      '</span><select data-id="' +
      e(row.id) +
      '"><option value="ham">ham</option><option value="spam">spam</option></select>';
    drill.append(label);
  });
  document.querySelector("#kaggle-check").onclick = () => {
    const chosen = [...drill.querySelectorAll("select")];
    const hits = chosen.filter((select) => {
      const row = kaggleGuide.drill.find((item) => item.id === select.dataset.id);
      return row && select.value === row.label;
    }).length;
    const feedback = document.querySelector("#kaggle-feedback");
    feedback.hidden = false;
    feedback.textContent =
      t("Файл принят: 4 строки, колонки Id и label, значения ham или spam. Верных меток ") +
      hits +
      t(" из 4. На Kaggle после проверки формата платформа считает метрику соревнования, а не ваше ощущение.");
  };
  const host = document.querySelector("#kaggle-practice");
  kaggleGuide.practice.forEach((item, index) => {
    const box = document.createElement("div");
    box.className = "quiz";
    box.innerHTML =
      "<h3>" +
      e(item.prompt) +
      '</h3><div class="answers">' +
      item.options
        .map(
          (option, optionIndex) =>
            '<button type="button" class="answer" data-answer="' +
            optionIndex +
            '">' +
            e(option) +
            "</button>",
        )
        .join("") +
      '</div><div class="feedback" hidden></div>';
    const reply = box.querySelector(".feedback");
    box.querySelectorAll(".answer").forEach((button) => {
      button.onclick = () => {
        const chosen = Number(button.dataset.answer);
        box.querySelectorAll(".answer").forEach((other) => {
          other.setAttribute("aria-pressed", Number(other.dataset.answer) === chosen);
        });
        reply.hidden = false;
        reply.textContent =
          (chosen === item.correct ? t("Верно. ") : t("Попробуйте ещё раз. ")) + item.explanation;
      };
    });
    box.dataset.step = String(index + 1);
    host.append(box);
  });
}
function renderModules() {
  view.innerHTML =
    pagehead(
      t("Учебный маршрут"),
      t("Учебные модули"),
      t("Первый модуль — словарь и пять чисел. Дальше в каждом модуле разбор, два тренажёра, самостоятельная работа и проверка."),
    ) +
    '<div class="overview-grid"><section class="panel module-list full">' +
    course.map((_, m) => row(m, true)).join("") +
    "</section>" +
    progress() +
    "</div>";
}
function lesson(m, s) {
  const c = course[m];
  state.last = [m, s];
  save("last");
  view.innerHTML =
    pagehead(
      t("Модуль ") +
      String(m + 1).padStart(2, "0") +
      " / " +
      String(course.length).padStart(2, "0") +
      " · " +
      e(c.duration),
      e(c.title),
      e(c.subtitle),
    ) +
    t('<div class="lesson-grid"><div><nav class="step-tabs" aria-label="Этапы урока">') +
    stages
      .map(
        (t, i) =>
          '<a href="' +
          link(m, i) +
          '" data-stage="' +
          i +
          '"' +
          (i === s ? ' aria-current="step"' : "") +
          ">" +
          (done(m, i) ? "✓ " : "") +
          t +
          "</a>",
      )
      .join("") +
    t('</nav><section class="panel stage-card"><div class="step-title">Этап ') +
    (s + 1) +
    t(' из 5</div><div id="stage"></div><div class="lesson-nav" id="stage-nav"></div></section></div><aside class="rail">') +
    progress() +
    t('<section class="panel lesson-toc"><h2>Модули</h2>') +
    course
      .map(
        (l, i) =>
          '<a href="' +
          link(i, nextStage(i)) +
          '"' +
          (m === i ? ' aria-current="page"' : "") +
          ">" +
          String(i + 1).padStart(2, "0") +
          " · " +
          e(l.title) +
          "</a>",
      )
      .join("") +
    "</section></aside></div>";
  const box = document.querySelector("#stage");
  function updateProgress() {
    const p = view.querySelector(".progress-card");
    p.outerHTML = progress();
    const tab = view.querySelector('[data-stage="' + s + '"]');
    tab.textContent = (done(m, s) ? "✓ " : "") + stages[s];
    nav();
  }
  function complete() {
    mark(m, s);
    updateProgress();
  }
  function nav() {
    const holder = document.querySelector("#stage-nav");
    holder.innerHTML = "";
    if (s === 0 && !done(m, 0)) {
      const b = document.createElement("button");
      b.className = "btn";
      b.textContent = t("Разбор изучен");
      b.onclick = complete;
      holder.append(b);
    }
    if (done(m, s)) {
      const a = document.createElement("a");
      a.className = "btn";
      const lastModule = m === course.length - 1;
      a.href =
        s < 4
          ? link(m, s + 1)
          : lastModule
            ? "#projects"
            : link(m + 1, nextStage(m + 1));
      a.textContent =
        s < 4 ? t("Следующий этап") : lastModule ? t("К проектам") : t("Следующий модуль");
      holder.append(a);
    }
  }
  if (s === 0) {
    box.className = "lesson-body";
    const seen = new Set();
    const terms = Array.isArray(c.terms)
      ? '<dl class="term-list">' +
        c.terms
          .map(
            ([name, text]) =>
              "<div><dt>" + e(name) + "</dt><dd>" + e(text) + "</dd></div>",
          )
          .join("") +
        "</dl>"
      : "";
    const labLink =
      c.lab === "gradient"
        ? t('<p><a class="btn" href="#lab">Открыть лабораторию и сделать один шаг</a></p>')
        : "";
    box.innerHTML =
      labLink +
      terms +
      c.sections
        .map((x) => {
          const body = m === 0 ? e(x.body) : hintText(x.body, seen);
          return (
            "<h2>" +
            e(x.title) +
            "</h2><p>" +
            body +
            "</p>" +
            (x.table ? renderTable(x.table) : "")
          );
        })
        .join("") +
      '<a class="textlink aside-link" href="' +
      e(c.resource.url) +
      '" target="_blank" rel="noopener">' +
      e(c.resource.label) +
      "</a>";
    bindTerms(box);
  }
  if (s === 1 || s === 2)
    workshop(box, workshops[m][s - 1], complete, done(m, s));
  if (s === 3) {
    box.className = "practice";
    box.innerHTML =
      t("<h2>Самостоятельная работа</h2><p>") +
      e(c.exercise) +
      t("</p><details><summary>Критерий готовности</summary><p>") +
      e(c.criteria) +
      t('</p></details><label for="note">Ваше решение или ссылка на результат</label><textarea id="note" name="solution" placeholder="Например, MAE базовой модели равна…"></textarea><small class="hint">Заметки и прогресс сохраняются в этом браузере.</small><div class="lesson-nav"><button class="btn secondary" id="practice-done">Отметить выполнение</button></div>');
    const input = box.querySelector("textarea"),
      b = box.querySelector("button");
    input.value = state.notes[m] || "";
    b.disabled = !input.value.trim() || done(m, s);
    input.oninput = () => {
      state.notes[m] = input.value;
      save("notes", m);
      b.disabled = !input.value.trim() || done(m, s);
    };
    b.onclick = () => {
      complete();
      b.disabled = true;
      b.textContent = t("Практика выполнена");
    };
    if (done(m, s)) b.textContent = t("Практика выполнена");
  }
  if (s === 3) {
    const resources = c.lab
      ? '<a class="textlink" href="' +
        (c.lab === "threshold" ? "#lab/threshold" : "#lab") +
        '">' +
        (c.lab === "gradient"
          ? t("Открыть лабораторию градиента")
          : t("Открыть лабораторию порогов")) +
        "</a>"
      : t('<a class="textlink" href="#projects">Исходный код и данные проектов</a>');
    box.insertAdjacentHTML("beforeend", resources);
  }
  if (s === 4) {
    const q = c.quiz;
    box.innerHTML =
      "<h2>" +
      e(q.question) +
      '</h2><div class="answers">' +
      q.options
        .map(
          (o, i) =>
            '<button class="answer" data-answer="' +
            i +
            '" aria-pressed="false">' +
            e(o) +
            "</button>",
        )
        .join("") +
      '</div><div aria-live="polite" id="reply"></div>';
    const show = (i) => {
      box
        .querySelectorAll(".answer")
        .forEach((b) =>
          b.setAttribute("aria-pressed", Number(b.dataset.answer) === i),
        );
      const reply = box.querySelector("#reply");
      reply.className = "feedback";
      reply.textContent =
        (i === q.correct ? t("Верно. ") : t("Попробуйте ещё раз. ")) + q.explanation;
    };
    box.querySelectorAll(".answer").forEach(
      (b) =>
        (b.onclick = () => {
          const i = Number(b.dataset.answer);
          state.quiz[m] = i;
          save("quiz", m);
          show(i);
          if (i === q.correct) complete();
        }),
    );
    if (Number.isInteger(state.quiz[m])) show(state.quiz[m]);
  }
  nav();
}
function workshop(box, x, complete, wasDone) {
  const seen = new Set();
  box.innerHTML =
    "<h2>" +
    hintText(x.prompt, seen) +
    "</h2>" +
    (x.data.length
      ? '<div class="exercise-data">' +
        x.data.map((line) => hintText(line, seen)).join("<br>") +
        "</div>"
      : "") +
    t('<div class="answers" id="inputs"></div><button class="btn secondary" id="submit">Проверить ответ</button><details><summary>Подсказка</summary><p>') +
    hintText(x.hint, seen) +
    '</p></details><div aria-live="polite" id="reply"></div>';
  const area = box.querySelector("#inputs"),
    reply = box.querySelector("#reply");
  let order = x.options.map((_, i) => i);
  if (x.type === "number")
    area.innerHTML =
      t('<label for="numeric">Числовой ответ</label><input class="numinput" id="numeric" name="answer" type="text" inputmode="decimal" autocomplete="off">');
  if (x.type === "multi")
    area.innerHTML = x.options
      .map(
        (o, i) =>
          '<label class="checkoption"><input type="checkbox" name="answers" value="' +
          i +
          '">' +
          hintText(o, seen) +
          "</label>",
      )
      .join("");
  if (x.type === "order") {
    if (order.join() === x.expected.join()) order.reverse();
    const paint = () => {
      area.innerHTML =
        '<ol class="orderlist">' +
        order
          .map(
            (k, i) =>
              '<li><div class="orderline"><span>' +
              hintText(x.options[k], seen) +
              '</span><button class="move" data-at="' +
              i +
              '" data-d="-1" ' +
              (!i ? "disabled" : "") +
              t(' aria-label="Выше: ') +
              e(x.options[k]) +
              t('">Выше</button><button class="move" data-at="') +
              i +
              '" data-d="1" ' +
              (i === order.length - 1 ? "disabled" : "") +
              t(' aria-label="Ниже: ') +
              e(x.options[k]) +
              t('">Ниже</button></div></li>'),
          )
          .join("") +
        "</ol>";
      area.querySelectorAll("button").forEach(
        (b) =>
          (b.onclick = () => {
            const i = +b.dataset.at,
              j = i + +b.dataset.d;
            [order[i], order[j]] = [order[j], order[i]];
            paint();
            const moved =
              area.querySelector(
                '[data-at="' + j + '"][data-d="' + b.dataset.d + '"]:enabled',
              ) || area.querySelector('[data-at="' + j + '"]:enabled');
            moved?.focus();
          }),
      );
      bindTerms(area);
    };
    paint();
  }
  if (wasDone) {
    reply.className = "hint";
    reply.textContent = t("Этап уже пройден. Можно решить ещё раз.");
  }
  box.querySelector("#submit").onclick = () => {
    let ok = false;
    if (x.type === "number") {
      const raw = area.querySelector("input").value.trim().replace(",", ".");
      ok =
        raw !== "" &&
        Number.isFinite(Number(raw)) &&
        Math.abs(Number(raw) - x.expected) <= (x.tolerance ?? 1e-8);
    }
    if (x.type === "multi") {
      const vals = Array.from(
        area.querySelectorAll(":checked"),
        (el) => +el.value,
      );
      ok = vals.join() === [...x.expected].sort((a, b) => a - b).join();
    }
    if (x.type === "order") ok = order.join() === x.expected.join();
    reply.className = "feedback";
    reply.textContent = ok
      ? t("Верно. ") + x.explanation
      : t("Пока не сходится. ") + x.hint;
    if (ok) complete();
  };
  bindTerms(box);
}
function laboratory() {
  view.innerHTML =
    pagehead(
      t("Эксперимент"),
      t("Лаборатория градиента"),
      t("Одна прямая и один признак. Сделайте шаг и посмотрите, как ошибка на обучении уменьшается. Формулу этого шага разбирает модуль «Как обучается модель» после этой страницы."),
    ) +
    t('<div class="lab-grid"><section class="panel lab-box"><h2>Модель и наблюдения</h2><p class="hint">X — индекс массы тела. Y — количественный показатель прогрессирования через год.</p><canvas aria-label="Диаграмма наблюдений и обучаемая прямая. Числовые результаты доступны ниже."></canvas><div class="lab-legend"><span><i></i>Обучение</span><span><i></i>Проверка</span><span><i></i>Модель</span></div><p class="lab-output hint" aria-live="polite">Загрузка данных…</p></section><section class="panel controls"><h2>Параметры обучения</h2><label>Скорость обучения<select><option value=".02">0,02 · медленно</option><option value=".12" selected>0,12 · умеренно</option><option value=".7">0,70 · крупный шаг</option></select></label><div class="lesson-nav"><button class="btn" data-steps="1">Один шаг</button><button class="btn secondary" data-steps="10">10 шагов</button></div><div class="lab-metrics" aria-live="polite">') +
    [
      ["epoch", t("Шаги")],
      ["slope", t("Наклон")],
      ["rmse", "RMSE train"],
      ["mae", t("MAE проверки")],
    ]
      .map(
        ([k, v]) =>
          '<div><b data-result="' + k + '">—</b><small>' + v + "</small></div>",
      )
      .join("") +
    t('</div><button class="btn secondary" data-steps="0">Сбросить</button></section></div><section class="panel practice"><h2>Что проверить</h2><p>Сначала один маленький шаг: ошибка на обучении обычно падает, наклон чуть меняется. Затем сбросьте модель и возьмите крупный шаг. Прямая может перескочить точки, и ошибка вырастет. Каждое обновление смотрит только на обучающие строки.</p><p>Модель начинает со среднего ответа. Признак приведён к единичному стандартному отклонению на обучении. Предсказание равно среднему ответу плюс наклон, умноженный на этот признак. В Python-проекте используются все десять признаков и другое разбиение.</p><a class="textlink" href="#lesson/5/1">Вернуться к формуле шага</a></section>');
  view.insertAdjacentHTML(
    "beforeend",
    `<section class="panel threshold"><div class="overline">Решение по прогнозу</div><h2>Когда предупреждать о долгой поездке?</h2>
 <p>Для 1 195 поездок NYC Taxi известны прогноз бустинга при посадке и фактическая длительность. Долгой считаем поездку дольше 20 минут. Сдвиньте порог предупреждения и найдите значение, при котором обнаружится хотя бы половина долгих поездок. Сколько будет ложных тревог?</p>
 <label for="cutoff">Предупреждать при прогнозе от <output for="cutoff">Загрузка…</output></label>
 <input id="cutoff" type="range" min="5" max="30" value="16" step="1" disabled>
 <div class="threshold-grid"><table><caption>Результат на валидационной выборке</caption><thead><tr><th scope="col">Решение</th><th scope="col">Долгая</th><th scope="col">До 20 мин</th></tr></thead><tbody><tr><th scope="row">Предупредили</th><td data-metric="tp">—</td><td data-metric="fp">—</td></tr><tr><th scope="row">Пропустили сигнал</th><td data-metric="fn">—</td><td data-metric="tn">—</td></tr></tbody></table>
 <div class="lab-metrics"><div><b data-metric="precision">—</b><small>Precision · доля верных тревог</small></div><div><b data-metric="recall">—</b><small>Recall · доля найденных долгих поездок</small></div></div></div>
 <p class="hint">Модель училась на поездках до 20 марта 2019 года. Здесь показаны прогнозы для следующего временного окна. Финальная тестовая выборка остаётся для отдельной оценки.</p><a class="textlink" href="#lesson/7/1">Разобрать метрики решений</a></section>`,
  );
  initThreshold(view.querySelector(".threshold"));
  const root = view.querySelector(".lab-grid");
  initRegression(root).then((draw) => {
    if (draw && root.isConnected) observe(root.querySelector("canvas"), draw);
  });
}
function projects() {
  const later = coreDone();
  view.innerHTML =
    pagehead(
      t("Итоговая практика"),
      t("Практические ML-проекты"),
      later
        ? t("Скачайте исходный код и выполните команды в каталоге проекта. В каждом архиве есть инструкции по установке, воспроизводимый эксперимент и вопросы для разбора.")
        : t("Сейчас открыты четыре проекта: таблица, прогноз поездки, сравнение способов подстроить текстовую модель и репетиция сдачи на Kaggle. Распознавание цифр и рекомендации откроются после всех модулей."),
    ) +
    '<div class="project-grid">' +
    projectCard(
      "flask",
      "lilac",
      t("Регрессия и модель как API"),
      t("442 наблюдения Diabetes, 10 числовых признаков. Сравните медиану, Ridge и градиентный бустинг. Даже более сложная модель может проиграть простой."),
      [
        t("Разделите данные на train, validation и test (264 / 89 / 89). Выберите модель по MAE на validation."),
        t("Переобучите победителя на train + validation. Тестовый MAE Ridge — 42,86 против 62,74 у медианы."),
        t("Отправьте запрос в FastAPI, затем проверьте сдвиг признаков и ошибку при появлении ответов."),
      ],
      "cd lab\npython -m pip install -r requirements.txt\npython train.py\npython -m uvicorn app:app --port 8000",
      "ml-lab.zip",
    ) +
    projectCard(
      "pulse",
      "mint",
      t("Прогноз длительности поездки"),
      t("6 433 исходные записи NYC Taxi. В момент посадки вам известны час, зона и тип такси. Реальная длительность появится лишь после завершения поездки."),
      [
        t("Постройте признаки на момент посадки. Уберите поездки, чей ответ ещё не был известен на границе обучения."),
        t("Сравните медиану и бустинг по времени. На 1 225 тестовых поездках MAE — 7,11 против 7,70 минуты."),
        t("Получите прогноз для новой поездки. Сравните дневные и ночные ошибки и решите, когда переобучать модель."),
      ],
      "cd ops-lab\npython -m pip install -r requirements.txt\npython taxi.py train\npython taxi.py monitor",
      "ops-lab.zip",
    ) +
    projectCard(
      "layers",
      "lilac",
      t("Дообучение и другие способы"),
      t("5 574 реальных SMS. Сравните постоянный ответ, TF-IDF, zero-shot, поиск похожих, замороженную голову, few-shot, LoRA, полное дообучение и продолжение языкового обучения."),
      [
        t("Разделите сообщения на train, validation и test. Способ выбирайте по F1 спама на validation."),
        t("На проверке лучший F1 0,9640 у связки «сначала язык, потом задача». На тесте у неё F1 0,9732."),
        t("Объясните, почему accuracy 0,8662 у постоянного ответа не годится и почему после теста выбор уже не меняют."),
      ],
      "cd tune-lab\npython -m pip install -r requirements.txt\npython tune.py",
      "tune-lab.zip",
    ) +
    projectCard(
      "target",
      "blue",
      t("Репетиция сдачи на Kaggle"),
      t("Те же 5 574 SMS, разложенные как соревнование: train с меткой, test без метки и sample_submission. Это локальная репетиция, не таблица Kaggle."),
      [
        t("Сравните постоянный ответ и TF-IDF по F1 спама на проверке из train. Победителя запишите в submission.csv."),
        t("На проверке TF-IDF получил F1 0,8350. Публичный F1 baseline равен 0,8872, закрытый 0,9051."),
        t("Сломайте файл ответа и убедитесь, что проверка формата отказывается его считать."),
      ],
      "cd kaggle-lab\npython -m pip install -r requirements.txt\npython baseline.py\npython score.py",
      "kaggle-lab.zip",
    ) +
    (later
      ? projectCard(
      "target",
      "blue",
      t("Распознавание рукописных цифр"),
      t("1 797 изображений. Сравните константный классификатор, логистическую регрессию и SVM по macro-F1."),
      [
        t("Обучите три модели. Зафиксируйте выбранную конфигурацию до теста."),
        t("Изучите матрицу ошибок. На 360 тестовых изображениях SVM ошиблась дважды."),
        t("Проверьте свою цифру и сдвиньте рисунок на пиксель. Объясните, какие данные нужны перед запуском на сканах форм."),
      ],
      "cd digits-lab\npython -m pip install -r requirements.txt\npython digits.py train\npython digits.py predict two.txt --shift-right 1",
      "digits-lab.zip",
    ) +
    projectCard(
      "layers",
      "amber",
      t("Рекомендательная система MovieLens"),
      t("100 000 реальных оценок фильмов от 943 пользователей. Соберите выдачу top-10 из истории, известной на момент запроса."),
      [
        t("Сравните популярность с рекомендациями по сходству фильмов. Для нового пользователя предусмотрите запасной вариант."),
        t("На тесте NDCG@10 выросла с 0,26673 до 0,27030, а Recall@10 снизилась с 0,08501 до 0,07475. Решите, что это означает для главной страницы."),
        t("Разделите новых и вернувшихся пользователей. Подготовьте дизайн онлайн-эксперимента до релиза."),
      ],
      "cd ranking-lab\npython -m pip install -r requirements.txt\npython rank.py --k 10",
      "ranking-lab.zip",
    )
      : "") +
    "</div>" +
    (later
      ? ""
      : t('<section class="panel"><h2>Позже по курсу</h2><p>Распознавание цифр сравнивает классификаторы по macro-F1. Рекомендации разбирают случай, когда две метрики спорят о релизе. Оба проекта ждут, пока закроются учебные модули.</p></section>')) +
    (later
      ? t('<section class="panel digit-practice"><div class="overline">Практика разбора ошибок</div><h2>Что видит OCR-модель?</h2><p>Угадайте цифру по изображению 8 × 8. Здесь десять верных прогнозов и обе ошибки из теста. Карточки подобраны для разбора, поэтому точность модели оценивайте по полному тесту.</p><div class="ocr-grid"><div class="pixel-image" role="img" aria-label="Рукописная цифра размером восемь на восемь пикселей"></div><div><strong class="case-id"></strong><div class="digit-options"></div><p role="status">Загрузка примеров…</p><button hidden class="btn secondary digit-next">Следующая цифра</button></div></div></section>')
      : "");
  const digits = view.querySelector(".digit-practice");
  if (digits) digitPractice(digits);
}
function projectCard(k, color, title, desc, steps, cmd, url) {
  return (
    '<article class="panel project">' +
    tile(k, color) +
    "<h2>" +
    title +
    "</h2><p>" +
    desc +
    "</p><ol>" +
    steps.map((x) => "<li>" + x + "</li>").join("") +
    t('</ol><pre tabindex="0" aria-label="Команды запуска"><code>') +
    e(cmd) +
    '</code></pre><a class="btn" href="./' +
    url +
    '" download>' +
    icon("download") +
    t("Скачать проект</a></article>")
  );
}
function render() {
  resizeObserver?.disconnect();
  const token = location.hash.slice(1);
  const [screen, n, s] = token.split("/");
  const section = [
    "modules",
    "glossary",
    "trading",
    "tune",
    "kaggle",
    "lab",
    "projects",
    "interview",
    "models",
  ].includes(screen)
    ? screen
    : screen === "lesson" && course[Number(n) - 1]
      ? "lesson"
      : "overview";
  const label = {
    overview: t("Обзор курса"),
    modules: t("Учебные модули"),
    lesson: t("Учебные модули"),
    glossary: t("Словарь"),
    trading: t("Торговые системы"),
    tune: t("Дообучение"),
    kaggle: t("Kaggle"),
    lab: t("Лаборатория"),
    projects: t("Проекты"),
    interview: t("Собеседование"),
    models: t("Каталог моделей"),
  }[section];
  document.title =
    section === "overview"
      ? t("Gradient: курс машинного обучения")
      : label + t(" · Gradient: курс машинного обучения");
  document.querySelector("#location").textContent = label;
  document.querySelectorAll("[data-gate='core']").forEach((a) => {
    a.hidden = !coreDone();
  });
  document.querySelectorAll("[data-nav]").forEach((a) => {
    if (a.dataset.nav === (section === "lesson" ? "modules" : section))
      a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (section === "lesson") lesson(+n - 1, stages[+s - 1] ? +s - 1 : 0);
  else if ((section === "interview" || section === "models") && !coreDone())
    lockedAdvanced(section);
  else if (section === "interview") interview(n);
  else if (section === "models") production(n);
  else
    ({
      overview: home,
      modules: renderModules,
      glossary: renderGlossary,
      trading: renderTrading,
      tune: renderTune,
      kaggle: renderKaggle,
      lab: laboratory,
      projects,
    })[section]();
  document
    .querySelectorAll("[data-icon]")
    .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
  window.scrollTo(0, 0);
  if (section === "lab" && n === "threshold")
    view.querySelector(".threshold")?.scrollIntoView();
  markingTerms = true;
  markTerms(view);
  markingTerms = false;
}
function lockedAdvanced(section) {
  const [m, s] = resume();
  view.innerHTML =
    pagehead(
      t("После модулей"),
      section === "interview" ? t("Собеседование закрыто") : t("Каталог закрыт"),
      t("Раздел откроется, когда будут пройдены все учебные модули. Следующий шаг — «") +
        e(course[m].title) +
        "».",
    ) +
    '<p><a class="btn" href="' +
    link(m, s) +
    t('">Сегодня: ') +
    e(course[m].title) +
    "</a></p>";
}
document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  document.querySelector("main").focus();
});
const contactToggle = document.querySelector(".contact-toggle");
const contactMenu = document.querySelector("#contact-menu");
function setContactMenu(open) {
  contactMenu.hidden = !open;
  contactToggle.setAttribute("aria-expanded", open ? "true" : "false");
}
contactToggle.addEventListener("click", () => {
  setContactMenu(contactMenu.hidden);
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".contact-fab")) setContactMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setContactMenu(false);
});
termObserver.observe(view, { childList: true, subtree: true });
window.addEventListener("hashchange", () => {
  render();
  const heading = view.querySelector("#stage h2") || view.querySelector("h1");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
});
render();

// Individual drafts are independent of the original course progress and of each other.
const answerKey = (id) => "gradient-interview-v1/" + id;
function readAnswer(id) {
  try {
    return JSON.parse(localStorage.getItem(answerKey(id))) || {};
  } catch {
    return {};
  }
}
function writeAnswer(id, answer) {
  try {
    localStorage.setItem(answerKey(id), JSON.stringify(answer));
  } catch {
    document.querySelector("#save-warning").hidden = false;
  }
}

const interviewTopics = [...new Set(interviewBank.map((q) => q.topic))];
function interview(questionId) {
  if (questionId === "exam") return readiness();
  const selected = interviewBank.find((q) => q.id === questionId);
  const mastered = interviewBank.filter(
    (q) => readAnswer(q.id).checks?.filter(Boolean).length === q.rubric.length,
  ).length;
  view.innerHTML = pagehead(
    t("Подготовка к собеседованию"),
    t("Интервью ML-инженера"),
    t("Сформулируйте ответ вслух, запишите ход решения и разберите уточняющий вопрос. Затем сравните свой ответ с примером и отметьте критерии, которые смогли объяснить самостоятельно."),
  );
  if (!selected) {
    view.insertAdjacentHTML(
      "beforeend",
      t('<section class="panel exam-head"><div><h2>Пробное интервью</h2><p>Пять вопросов, по одному из каждой темы. Начните с тем, в которых остались пробелы. Результат основан на вашей самооценке.</p><strong>Разобраны все критерии у ') +
        mastered +
        t(" из ") +
        interviewBank.length +
        t(' вопросов</strong></div><button class="btn" id="mock-start">Начать интервью</button></section><div class="bank-grid">') +
        interviewTopics
          .map(
            (topic) =>
              '<section class="panel bank-topic"><h2>' +
              e(topic) +
              "</h2>" +
              interviewBank
                .filter((q) => q.topic === topic)
                .map((q) => {
                  const a = readAnswer(q.id);
                  return (
                    '<a href="#interview/' +
                    q.id +
                    '"><span>' +
                    e(q.question) +
                    "</span><small>" +
                    (a.checks
                      ? a.checks.filter(Boolean).length + " / 3"
                      : a.draft
                        ? t("Черновик")
                        : t("Открыть")) +
                    "</small></a>"
                  );
                })
                .join("") +
              "</section>",
          )
          .join("") +
        "</div>",
    );
    const earned = readAnswer("exam-result").best;
    view
      .querySelector(".exam-head")
      .insertAdjacentHTML(
        "afterend",
        t('<section class="panel exam-head"><div><h2>Контрольные кейсы</h2><p>Шесть задач с автоматической проверкой по метрикам, данным, поиску и эксплуатации.</p>') +
          (Number.isInteger(earned)
            ? t("<strong>Лучший результат ") + earned + t(" из 6</strong>")
            : "") +
          t('</div><a class="btn secondary" href="#interview/exam">Решить кейсы</a></section>'),
      );
    document.querySelector("#mock-start").onclick = () => {
      const ids = interviewTopics.map((topic) => {
        const pool = interviewBank.filter((q) => q.topic === topic);
        const score = (q) =>
          readAnswer(q.id).checks?.filter(Boolean).length || 0;
        const min = Math.min(...pool.map(score));
        const weak = pool.filter((q) => score(q) === min);
        return weak[Math.floor(Math.random() * weak.length)].id;
      });
      location.hash =
        "interview/" +
        ids[0] +
        "/round/" +
        ids.join(",") +
        "/" +
        Date.now().toString(36);
    };
    return;
  }
  const [, , mode, sequence, attempt] = location.hash.slice(1).split("/");
  const ids = (sequence || "").split(",");
  const inRound =
    mode === "round" &&
    /^[a-z0-9]{6,12}$/.test(attempt || "") &&
    ids.length === interviewTopics.length &&
    new Set(ids).size === ids.length &&
    ids.every((id) => interviewBank.some((q) => q.id === id)) &&
    ids.includes(selected.id);
  const index = ids.indexOf(selected.id);
  // Keep each rehearsal separate so old drafts cannot answer a new mock interview.
  const attemptKey = (id) => "gradient-mock/" + attempt + "/" + id;
  const readRound = (id) => {
    try {
      return JSON.parse(sessionStorage.getItem(attemptKey(id))) || {};
    } catch {
      return {};
    }
  };
  const a = inRound ? readRound(selected.id) : readAnswer(selected.id);
  function persist() {
    if (inRound) {
      try {
        sessionStorage.setItem(attemptKey(selected.id), JSON.stringify(a));
      } catch {
        document.querySelector("#save-warning").hidden = false;
      }
      if (!a.checks) return;
    }
    writeAnswer(selected.id, a);
  }
  view.insertAdjacentHTML(
    "beforeend",
    '<section class="panel answer-sheet"><div class="sectionhead"><span class="overline">' +
      e(selected.topic) +
      t('</span><a class="textlink" href="#interview">Все вопросы</a></div>') +
      (inRound
        ? t('<p class="hint">Вопрос ') + (index + 1) + t(" из ") + ids.length + "</p>"
        : "") +
      "<h2>" +
      e(selected.question) +
      t("</h2><p><strong>Уточнение интервьюера</strong><br>") +
      e(selected.followup) +
      t('</p><label for="response">Ваш ответ</label><textarea id="response" rows="5" placeholder="Запишите расчёт, предположения и способ проверки…"></textarea><button class="btn" id="compare">Сравнить с разбором</button><div id="review"></div><div id="round-result" aria-live="polite"></div></section>'),
  );
  const input = view.querySelector("#response"),
    compare = view.querySelector("#compare"),
    review = view.querySelector("#review");
  input.value = a.draft || "";
  const drawReview = () => {
    compare.hidden = true;
    review.innerHTML =
      t("<h3>Пример ответа</h3><p>") +
      e(selected.example) +
      t("</p><fieldset><legend>Что вы объяснили самостоятельно?</legend>") +
      selected.rubric
        .map(
          (v, i) =>
            '<label class="checkoption"><input type="checkbox" ' +
            (a.checks?.[i] ? "checked" : "") +
            ">" +
            e(v) +
            "</label>",
        )
        .join("") +
      t('</fieldset><p class="hint">Пустой пункт — тема для повторения. Оцените каждый критерий, даже если пока пропустили все.</p>') +
      (inRound
        ? '<button class="btn secondary" id="round-next">' +
          (index === ids.length - 1 ? t("Подвести итог") : t("Следующий вопрос")) +
          "</button>"
        : "");
    const checks = Array.from(review.querySelectorAll("input"));
    for (const c of checks)
      c.onchange = () => {
        a.checks = checks.map((x) => x.checked);
        persist();
      };
    if (inRound)
      review.querySelector("#round-next").onclick = () => {
        if (index < ids.length - 1) {
          location.hash =
            "interview/" +
            ids[index + 1] +
            "/round/" +
            sequence +
            "/" +
            attempt;
          return;
        }
        const records = ids.map((id) => ({
          q: interviewBank.find((x) => x.id === id),
          a: readRound(id),
        }));
        const score = records.reduce(
          (n, { a }) => n + (a.checks || []).filter(Boolean).length,
          0,
        );
        const result = document.querySelector("#round-result");
        result.innerHTML =
          t("<h3>Итог интервью · ") +
          score +
          " / " +
          3 * ids.length +
          t("</h3><p>Критерии для повторения</p>") +
          (score === 3 * ids.length
            ? t("<p>Вы отметили все критерии.</p>")
            : "<ul>" +
              records
                .flatMap(({ q, a }) =>
                  q.rubric.map((r, i) =>
                    a.checks?.[i]
                      ? ""
                      : '<li><a class="textlink" href="#interview/' +
                        q.id +
                        '">' +
                        e(q.topic) +
                        "</a> · " +
                        e(r) +
                        "</li>",
                  ),
                )
                .join("") +
              "</ul>") +
          t('<a class="textlink" href="#interview">Вернуться к банку вопросов</a>');
        result.scrollIntoView({ block: "nearest" });
      };
  };
  compare.disabled = !input.value.trim();
  input.oninput = () => {
    a.draft = input.value;
    persist();
    compare.disabled = !input.value.trim();
  };
  compare.onclick = () => {
    a.checks = a.checks || [false, false, false];
    persist();
    drawReview();
  };
  if (a.checks) drawReview();
}

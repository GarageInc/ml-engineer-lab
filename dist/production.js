function production(modelId) {
  const selected = modelLibrary.find((model) => model.id === modelId);
  view.innerHTML = pagehead(
    t("Инженерная практика"),
    t("Модели для продакшена"),
    t("Все пять примеров запущены на CPU в Python 3.11. Для каждого создайте отдельное окружение, получите указанные веса и сравните результат с приведённым выводом. Затем измерьте качество и задержку на своих данных."),
  );
  if (selected) {
    const m = selected;
    view.insertAdjacentHTML(
      "beforeend",
      '<article class="panel model-detail"><div class="sectionhead"><span class="overline">' +
        e(m.task) +
        t('</span><a class="textlink" href="#models">Весь каталог</a></div><h2>') +
        e(m.name) +
        "</h2><p>" +
        e(m.use) +
        t("</p><p><strong>Источник и лицензия</strong><br>") +
        e(m.source) +
        " · " +
        e(m.license) +
        '<br><a class="textlink" target="_blank" rel="noopener" href="' +
        e(m.url) +
        t('">Открыть первоисточник</a></p><h3>Установка</h3><pre tabindex="0"><code>') +
        e(m.install) +
        t('</code></pre><h3>Первый прогноз</h3><pre tabindex="0"><code>') +
        e(m.code) +
        t("</code></pre><h3>Границы применения</h3><p>") +
        e(m.limits) +
        t("</p><h3>Приёмка на ваших данных</h3><p>") +
        e(m.gate) +
        t('</p><a class="btn secondary" href="#interview">Отработать объяснение на интервью</a></article>'),
    );
    return;
  }
  view.insertAdjacentHTML(
    "beforeend",
    '<div class="bank-grid">' +
      modelLibrary
        .map(
          (m) =>
            '<a class="panel catalog-item" href="#models/' +
            m.id +
            '"><span class="overline">' +
            e(m.task) +
            "</span><h2>" +
            e(m.name) +
            "</h2><p>" +
            e(m.use) +
            "</p><small>" +
            e(m.source) +
            " · " +
            e(m.license) +
            "</small></a>",
        )
        .join("") +
      t('</div><section class="panel release-notes"><h2>Путь модели до первого релиза</h2><ol><li>Сохраните версию весов, токенизатора и зависимостей. Соберите образ и прогрейте модель до первого запроса.</li><li>Зафиксируйте текущий baseline, представительную выборку и критерии приёмки. Сравните ошибки по языкам, размерам входа и редким случаям.</li><li>Измерьте p95 и расход памяти на целевом оборудовании под ожидаемой нагрузкой. Проверьте тайм-аут и поведение сервиса при недоступности модели.</li><li>Подайте копию рабочего трафика на новую версию. После проверки включайте её для части запросов, следите за сигналами качества и сохраняйте возможность возврата к прежней версии.</li></ol></section>'),
  );
}

async function digitPractice(panel) {
  const feedback = panel.querySelector("[role=status]");
  try {
    const response = await fetch("./digit-cases.json");
    if (!response.ok) throw Error("data");
    const cases = await response.json();
    if (!panel.isConnected) return;
    // Start with an actual mistake. Interleave examples so position does not reveal the label.
    const deck = [
      ...cases.filter((c) => c.actual !== c.predicted),
      ...cases.filter((c) => c.actual === c.predicted),
    ];
    const order = [0, 5, 10, 3, 7, 1, 2, 8, 4, 9, 6, 11];
    let step = 0;
    const display = () => {
      const c = deck[order[step]];
      panel.querySelector(".pixel-image").innerHTML = c.pixels
        .map(
          (x) => '<i style="--level:' + Math.round((x * 100) / 16) + '%"></i>',
        )
        .join("");
      panel.querySelector(".case-id").textContent =
        t("Карточка ") +
        (step + 1) +
        t(" из ") +
        deck.length +
        t(" · строка ") +
        c.index;
      const choices = panel.querySelector(".digit-options");
      choices.innerHTML = Array.from(
        { length: 10 },
        (_, i) => '<button class="answer" type="button">' + i + "</button>",
      ).join("");
      panel.querySelector(".digit-next").hidden = true;
      feedback.textContent = t("Назовите цифру, затем сравните три ответа.");
      choices.querySelectorAll("button").forEach(
        (b) =>
          (b.onclick = () => {
            feedback.textContent =
              t("Ваш ответ ") +
              b.textContent +
              t(" · Метка ") +
              c.actual +
              t(" · Прогноз SVM ") +
              c.predicted +
              ". " +
              (c.actual === c.predicted
                ? t("Модель распознала цифру верно.")
                : t("Это реальная ошибка на отложенном тесте. Какие штрихи могли привести к такому ответу?"));
            choices
              .querySelectorAll("button")
              .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
            panel.querySelector(".digit-next").hidden = false;
          }),
      );
    };
    panel.querySelector(".digit-next").onclick = () => {
      step = (step + 1) % deck.length;
      display();
      panel.querySelector(".digit-options button").focus();
    };
    display();
  } catch {
    feedback.textContent =
      t("Не удалось загрузить изображения. Обновите страницу.");
  }
}

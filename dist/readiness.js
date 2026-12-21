// These short cases have checkable answers. The oral interview uses a separate rubric.
const readinessCases = [
  {
    question:
      t("Поиск нашёл нужный документ среди 20 кандидатов для 84 из 100 запросов. Какой максимальный Recall@1 в процентах достижим после идеального переранжирования, если у запроса один нужный документ?"),
    answer: 84,
    reason:
      t("Переранжирование меняет только порядок. У 16 запросов нужный документ отсутствует уже на первом этапе."),
    lesson: "retrieval-ceiling",
  },
  {
    question:
      t("Классификатор пометил 50 обращений, из них 35 действительно требуют эскалации. Всего таких обращений 70. Чему равен recall в процентах?"),
    answer: 50,
    reason:
      t("35 / 70 = 0,5. Деление 35 / 50 даёт precision и отвечает на другой вопрос."),
    lesson: "rare-alert",
  },
  {
    question:
      t("Нужно обучить модель в понедельник в 10:00. Строка события относится к воскресенью, ответ клиента появляется в понедельник в 12:00. Как использовать эту строку?"),
    options: [
      t("Включить в train с финальной меткой"),
      t("Исключить из этого train и дождаться метки для следующего обучения"),
      t("Заполнить пропуск отрицательным классом"),
    ],
    answer: 1,
    reason:
      t("На срезе 10:00 метка ещё неизвестна. Замена её нулём систематически исказит ответы с большой задержкой."),
    lesson: "feature-asof",
  },
  {
    question:
      t("Под нагрузкой один прогретый воркер устойчиво обрабатывает 40 запросов/с при допустимой задержке. Какое минимальное число таких воркеров нужно на 120 запросов/с, если плановая загрузка каждого максимум 75%?"),
    answer: 4,
    reason:
      t("Допустимая пропускная способность одного воркера 40 × 0,75 = 30 запросов/с. Для 120 понадобится четыре. Резерв на отказ узла планируют отдельно."),
    lesson: "capacity",
  },
  {
    question:
      t("На MovieLens NDCG@10 выросла, Recall@10 упала. Какое решение можно обосновать этими наблюдениями?"),
    options: [
      t("Сразу заменить старую модель всем пользователям"),
      t("Отказаться от рекомендаций для новых пользователей"),
      t("Изучить сегменты и провести контролируемый онлайн-тест с целевой продуктовой метрикой"),
    ],
    answer: 2,
    reason:
      t("NDCG учитывает позиции попаданий, recall — охват понравившихся объектов. Офлайн-изменения сами по себе не устанавливают причинный эффект на продукт."),
    lesson: "ab-readout",
  },
  {
    question:
      t("В canary ошибки новой версии удвоились только на длинных русскоязычных запросах. Старая версия и источник трафика стабильны. Какой первый шаг позволит ограничить ущерб?"),
    options: [
      t("Вернуть затронутый трафик на прежнюю версию, сохранить примеры и сравнить предобработку"),
      t("Переобучить новую модель на всех поступивших запросах немедленно"),
      t("Скрыть этот сегмент из общего отчёта"),
    ],
    answer: 0,
    reason:
      t("Возврат трафика ограничивает ущерб. Сохранённые версии и запросы помогут воспроизвести проблему и проверить токенизацию и усечение входов."),
    lesson: "skew",
  },
];

function readiness() {
  view.innerHTML =
    pagehead(
      t("Проверка знаний"),
      t("Контрольные кейсы"),
      t("Решите шесть задач без подсказок. После отправки вы получите балл, разбор каждого решения и вопросы для повторения."),
    ) +
    '<form class="panel exam-form">' +
    readinessCases
      .map(
        (q, i) =>
          "<fieldset><legend>" +
          (i + 1) +
          ". " +
          e(q.question) +
          "</legend>" +
          (q.options
            ? q.options
                .map(
                  (s, j) =>
                    '<label class="checkoption"><input required type="radio" name="q' +
                    i +
                    '" value="' +
                    j +
                    '">' +
                    e(s) +
                    "</label>",
                )
                .join("")
            : t('<label>Числовой ответ <input class="numinput" name="q') +
              i +
              '" required type="number" step="any"></label>') +
          '<div class="exam-feedback"></div></fieldset>',
      )
      .join("") +
    t('<button class="btn">Проверить решения</button><div id="test-score" role="status"></div><a class="textlink" href="#interview">К устным вопросам</a></form>');
  const form = view.querySelector("form");
  form.onsubmit = (evt) => {
    evt.preventDefault();
    const data = new FormData(form);
    let correct = 0;
    readinessCases.forEach((q, i) => {
      const right = Number(data.get("q" + i)) === q.answer;
      if (right) correct++;
      form.querySelectorAll(".exam-feedback")[i].innerHTML =
        "<p><strong>" +
        (right ? t("Верно.") : t("Разберите этот случай.")) +
        "</strong> " +
        e(q.reason) +
        '</p><a class="textlink" href="#interview/' +
        q.lesson +
        t('">Потренировать объяснение</a>');
    });
    const best = Math.max(Number(readAnswer("exam-result").best) || 0, correct);
    writeAnswer("exam-result", { best });
    const status = form.querySelector("#test-score");
    status.textContent =
      t("Верных решений ") +
      correct +
      t(" из ") +
      readinessCases.length +
      t(". Лучший результат ") +
      best +
      t(" из ") +
      readinessCases.length +
      ".";
  };
}

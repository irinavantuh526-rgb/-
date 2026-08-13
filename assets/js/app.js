const quizQuestions = [
  {
    id: "businessType",
    title: "Какая у вас сфера бизнеса?",
    type: "single",
    hint: "Ответ нужен для персонализации результата.",
    options: [
      { label: "Торговля" },
      { label: "Производство" },
      { label: "Услуги" },
      { label: "Проектный бизнес" },
      { label: "Строительство" },
      { label: "Общепит" },
      { label: "Маркетплейсы" },
      { label: "Другое" }
    ]
  },
  {
    id: "revenue",
    title: "Какой примерный ежемесячный оборот?",
    type: "single",
    hint: "Точные выводы по обороту без документов делать нельзя.",
    options: [
      { label: "До 1 млн руб." },
      { label: "1-5 млн руб." },
      { label: "5-15 млн руб." },
      { label: "15-50 млн руб." },
      { label: "Более 50 млн руб." },
      { label: "Не хочу указывать" }
    ]
  },
  {
    id: "reports",
    title: "Какие отчеты вы регулярно смотрите?",
    type: "multi",
    hint: "Можно выбрать несколько вариантов.",
    options: [
      { label: "Остатки денег на счетах", points: 2 },
      { label: "ДДС / движение денег", points: 12, flags: { hasCash: true } },
      { label: "P&L / ОПиУ", points: 12, flags: { hasProfit: true } },
      { label: "Баланс", points: 8 },
      { label: "Дебиторская задолженность", points: 5 },
      { label: "Кредиторская задолженность", points: 5 },
      { label: "Маржинальность товаров/проектов", points: 10, flags: { hasMargin: true } },
      { label: "План-факт", points: 12, flags: { hasPlanFact: true } },
      { label: "Отчетов нет или они нерегулярные", points: 0, risks: { dataRisk: 2, cashRisk: 1, profitRisk: 1 } }
    ]
  },
  {
    id: "mainPain",
    title: "Что сейчас больше всего мешает управлять финансами?",
    type: "single",
    hint: "Выберите главный барьер.",
    options: [
      { label: "Непонятно, сколько реально зарабатываем", risks: { profitRisk: 3 } },
      { label: "Бывают кассовые разрывы", risks: { cashRisk: 3 } },
      { label: "Нет единой картины по деньгам", risks: { cashRisk: 2, dataRisk: 1 } },
      { label: "Непонятна прибыльность направлений", risks: { profitRisk: 3 } },
      { label: "Расходы растут, но причины неясны", risks: { profitRisk: 1, planFactRisk: 2 } },
      { label: "Отчеты собираются слишком долго", risks: { dataRisk: 3, aiNeed: 1 } },
      { label: "Данные в разных таблицах и системах", risks: { dataRisk: 3, aiNeed: 1 } },
      { label: "Не хватает планирования", risks: { planFactRisk: 3 } }
    ]
  },
  {
    id: "dataSources",
    title: "Где сейчас хранятся финансовые данные?",
    type: "multi",
    hint: "Можно выбрать несколько источников.",
    options: [
      { label: "1С", points: 1 },
      { label: "Excel", points: 1 },
      { label: "Google Sheets", points: 1 },
      { label: "Банк-клиент", points: 1 },
      { label: "CRM", points: 1 },
      { label: "Маркетплейсы", points: 1 },
      { label: "Кассовая система", points: 1 },
      { label: "Данные собираются вручную", risks: { dataRisk: 3, aiNeed: 1 } },
      { label: "Не знаю", risks: { dataRisk: 2 } }
    ]
  },
  {
    id: "frequency",
    title: "Как часто вы получаете управленческие отчеты?",
    type: "single",
    hint: "Регулярность отчетности влияет на прозрачность управления.",
    options: [
      { label: "Ежедневно", points: 10 },
      { label: "Еженедельно", points: 9 },
      { label: "Ежемесячно", points: 7 },
      { label: "Нерегулярно", points: 3, risks: { dataRisk: 2 } },
      { label: "Только по запросу", points: 2, risks: { dataRisk: 2, dashboardNeed: 1 } },
      { label: "Не получаю", points: 0, risks: { dataRisk: 3, profitRisk: 1, cashRisk: 1 } }
    ]
  },
  {
    id: "profitSpeed",
    title: "Насколько быстро вы можете понять прибыль по направлению или проекту?",
    type: "single",
    hint: "Это показывает качество аналитики прибыли.",
    options: [
      { label: "Сразу вижу в отчете", points: 10 },
      { label: "Могу получить за 1-2 дня", points: 7 },
      { label: "Нужно собирать вручную", points: 3, risks: { profitRisk: 2, dataRisk: 1, aiNeed: 1 } },
      { label: "Не могу точно посчитать", points: 0, risks: { profitRisk: 3 } },
      { label: "Такой аналитики нет", points: 0, risks: { profitRisk: 3 } }
    ]
  },
  {
    id: "planFact",
    title: "Есть ли план-факт анализ?",
    type: "single",
    hint: "План-факт помогает видеть отклонения и причины изменений.",
    options: [
      { label: "Да, регулярно", points: 12 },
      { label: "Частично", points: 6, risks: { planFactRisk: 1 } },
      { label: "Только по выручке", points: 4, risks: { planFactRisk: 2 } },
      { label: "Только по расходам", points: 4, risks: { planFactRisk: 2 } },
      { label: "Нет", points: 0, risks: { planFactRisk: 3 } },
      { label: "Не уверен", points: 0, risks: { planFactRisk: 2, dataRisk: 1 } }
    ]
  },
  {
    id: "goal",
    title: "Что хотите получить в первую очередь?",
    type: "single",
    hint: "Ответ влияет на рекомендуемый формат работы.",
    options: [
      { label: "Понять реальную прибыль", risks: { profitRisk: 3 } },
      { label: "Контролировать движение денег", risks: { cashRisk: 3 } },
      { label: "Видеть маржинальность направлений", risks: { profitRisk: 2, dashboardNeed: 1 } },
      { label: "Сократить ручную работу с отчетами", risks: { dataRisk: 2, aiNeed: 2 } },
      { label: "Собрать дашборд для собственника", risks: { dashboardNeed: 3 } },
      { label: "Наладить регулярный план-факт", risks: { planFactRisk: 3 } },
      { label: "Использовать ИИ для ускорения финансовой аналитики", risks: { aiNeed: 3, dataRisk: 1 } }
    ]
  }
];

const resultContent = {
  profitRisk: {
    title: "Главная зона внимания — прозрачность прибыли",
    packageTitle: "Аналитика прибыли",
    intro: "Подходит, если нужно понять, сколько бизнес реально зарабатывает и какие направления дают прибыль.",
    riskText: "По вашим ответам можно предположить, что бизнесу важно усилить аналитику прибыли. Возможная проблема — выручка есть, но собственнику сложно быстро понять, какие направления, товары, проекты или клиенты действительно зарабатывают.",
    bullets: [
      "Управленческий P&L.",
      "Классификация доходов и расходов.",
      "Анализ маржинальности.",
      "Прибыль по направлениям.",
      "Регулярный аналитический комментарий."
    ],
    steps: [
      "Настроить управленческий P&L.",
      "Разделить доходы и расходы по направлениям.",
      "Проверить маржинальность.",
      "Выявить убыточные зоны.",
      "Подготовить регулярный отчет собственнику."
    ]
  },
  cashRisk: {
    title: "Главная зона внимания — движение денег",
    packageTitle: "Аналитика денег и платежей",
    intro: "Подходит, если нужно контролировать движение денег, платежи и обязательства.",
    riskText: "По вашим ответам можно предположить, что бизнесу важно усилить контроль денежных потоков. Возможная проблема — платежи, поступления и обязательства не собраны в понятный прогноз.",
    bullets: [
      "ДДС.",
      "Платежный календарь.",
      "Прогноз движения денег.",
      "Контроль дебиторки и кредиторки.",
      "Регулярный отчет по денежной позиции."
    ],
    steps: [
      "Настроить ДДС.",
      "Собрать платежный календарь.",
      "Проверить дебиторскую и кредиторскую задолженность.",
      "Подготовить прогноз движения денег.",
      "Внедрить регулярный денежный отчет."
    ]
  },
  dataRisk: {
    title: "Главная зона внимания — разрозненные данные",
    packageTitle: "Единая финансовая аналитика",
    intro: "Подходит, если данные находятся в разных системах и отчеты собираются вручную.",
    riskText: "По вашим ответам можно предположить, что финансовые данные находятся в разных системах или собираются вручную. Это может замедлять подготовку отчетов и снижать качество управленческой картины.",
    bullets: [
      "Аудит источников данных.",
      "Структура справочников.",
      "Единая модель управленческой отчетности.",
      "Автоматизация повторяющихся операций.",
      "Настройка регулярных отчетов."
    ],
    steps: [
      "Описать источники данных.",
      "Согласовать справочники доходов и расходов.",
      "Собрать единую структуру отчетности.",
      "Определить порядок обновления данных.",
      "Автоматизировать повторяющиеся операции там, где это возможно."
    ]
  },
  planFactRisk: {
    title: "Главная зона внимания — контроль отклонений",
    packageTitle: "План-факт и контроль отклонений",
    intro: "Подходит, если нужно контролировать выполнение планов и понимать причины отклонений.",
    riskText: "По вашим ответам можно предположить, что бизнесу не хватает регулярного сравнения плана и факта. Без этого сложнее понимать, почему меняется прибыль, расходы, выручка или денежный поток.",
    bullets: [
      "Плановые показатели.",
      "План-факт по выручке.",
      "План-факт по расходам.",
      "План-факт по прибыли.",
      "Анализ отклонений."
    ],
    steps: [
      "Определить плановые показатели.",
      "Настроить план-факт по выручке.",
      "Настроить план-факт по расходам.",
      "Анализировать отклонения.",
      "Регулярно готовить выводы для собственника."
    ]
  },
  dashboardNeed: {
    title: "Главная зона внимания — быстрый управленческий обзор",
    packageTitle: "Финансовый дашборд собственника",
    intro: "Подходит, если нужно видеть ключевые показатели бизнеса на одном экране.",
    riskText: "По вашим ответам можно предположить, что собственнику нужен единый экран с ключевыми финансовыми показателями. Такой дашборд помогает быстрее видеть деньги, прибыль, обязательства, отклонения и динамику бизнеса.",
    bullets: [
      "Определение ключевых метрик.",
      "Подготовка структуры данных.",
      "Визуализация показателей.",
      "Дашборд по деньгам, прибыли, расходам и обязательствам.",
      "Аналитические комментарии."
    ],
    steps: [
      "Определить ключевые показатели.",
      "Подготовить структуру данных.",
      "Собрать дашборд.",
      "Добавить регулярное обновление.",
      "Настроить аналитические комментарии."
    ]
  }
};

const riskPriority = ["cashRisk", "profitRisk", "dataRisk", "planFactRisk", "dashboardNeed", "aiNeed"];

const state = {
  index: 0,
  answers: {},
  result: null
};

const elements = {
  startQuiz: document.getElementById("startQuiz"),
  quizStart: document.getElementById("quizStart"),
  quizBody: document.getElementById("quizBody"),
  questionCounter: document.getElementById("questionCounter"),
  progressFill: document.getElementById("progressFill"),
  questionTitle: document.getElementById("questionTitle"),
  questionHint: document.getElementById("questionHint"),
  optionsGrid: document.getElementById("optionsGrid"),
  quizError: document.getElementById("quizError"),
  prevQuestion: document.getElementById("prevQuestion"),
  nextQuestion: document.getElementById("nextQuestion"),
  result: document.getElementById("result"),
  resultTitle: document.getElementById("resultTitle"),
  scoreValue: document.getElementById("scoreValue"),
  scoreBar: document.getElementById("scoreBar"),
  scoreText: document.getElementById("scoreText"),
  riskTitle: document.getElementById("riskTitle"),
  riskText: document.getElementById("riskText"),
  packageTitle: document.getElementById("packageTitle"),
  packageIntro: document.getElementById("packageIntro"),
  packageList: document.getElementById("packageList"),
  stepsList: document.getElementById("stepsList"),
  aiResult: document.getElementById("aiResult"),
  restartQuiz: document.getElementById("restartQuiz"),
  leadForm: document.getElementById("leadForm"),
  formStatus: document.getElementById("formStatus"),
  modal: document.getElementById("modal"),
  modalTitle: document.getElementById("modalTitle"),
  modalText: document.getElementById("modalText"),
  modalClose: document.getElementById("modalClose")
};

function renderQuestion() {
  const question = quizQuestions[state.index];
  const selected = state.answers[question.id] || (question.type === "multi" ? [] : "");

  elements.questionCounter.textContent = `Вопрос ${state.index + 1} из ${quizQuestions.length}`;
  elements.progressFill.style.width = `${((state.index + 1) / quizQuestions.length) * 100}%`;
  elements.questionTitle.textContent = question.title;
  elements.questionHint.textContent = question.hint || "";
  elements.optionsGrid.innerHTML = "";
  elements.quizError.classList.add("hidden");
  elements.prevQuestion.disabled = state.index === 0;
  elements.nextQuestion.textContent = state.index === quizQuestions.length - 1 ? "Показать результат" : "Далее";

  question.options.forEach((option, optionIndex) => {
    const id = `${question.id}-${optionIndex}`;
    const label = document.createElement("label");
    label.className = "option";

    const input = document.createElement("input");
    input.type = question.type === "multi" ? "checkbox" : "radio";
    input.name = question.id;
    input.value = option.label;
    input.checked = question.type === "multi" ? selected.includes(option.label) : selected === option.label;
    input.addEventListener("change", () => storeAnswer(question, option.label, input.checked));

    const text = document.createElement("span");
    text.textContent = option.label;
    label.setAttribute("for", id);
    input.id = id;

    label.append(input, text);
    elements.optionsGrid.appendChild(label);
  });
}

function storeAnswer(question, value, checked) {
  if (question.type === "multi") {
    const values = new Set(state.answers[question.id] || []);
    if (checked) {
      values.add(value);
    } else {
      values.delete(value);
    }
    state.answers[question.id] = Array.from(values);
  } else {
    state.answers[question.id] = value;
  }
}

function hasAnswer(question) {
  const answer = state.answers[question.id];
  return Array.isArray(answer) ? answer.length > 0 : Boolean(answer);
}

function startQuiz() {
  elements.quizStart.classList.add("hidden");
  elements.quizBody.classList.remove("hidden");
  renderQuestion();
}

function goNext() {
  const question = quizQuestions[state.index];
  if (!hasAnswer(question)) {
    elements.quizError.classList.remove("hidden");
    return;
  }

  if (state.index < quizQuestions.length - 1) {
    state.index += 1;
    renderQuestion();
  } else {
    showResult();
  }
}

function goPrev() {
  if (state.index > 0) {
    state.index -= 1;
    renderQuestion();
  }
}

function calculateResult() {
  let score = 0;
  const risks = {
    profitRisk: 0,
    cashRisk: 0,
    dataRisk: 0,
    planFactRisk: 0,
    dashboardNeed: 0,
    aiNeed: 0
  };

  const reportAnswer = state.answers.reports || [];
  const hasReport = label => reportAnswer.includes(label);

  if (reportAnswer.length) {
    if (!hasReport("ДДС / движение денег")) risks.cashRisk += 2;
    if (!hasReport("P&L / ОПиУ")) risks.profitRisk += 2;
    if (!hasReport("План-факт")) risks.planFactRisk += 2;
    if (!hasReport("Маржинальность товаров/проектов")) risks.profitRisk += 1;
  }

  quizQuestions.forEach(question => {
    const answer = state.answers[question.id];
    const selectedLabels = Array.isArray(answer) ? answer : [answer];

    question.options.forEach(option => {
      if (!selectedLabels.includes(option.label)) return;
      score += option.points || 0;
      addRisks(risks, option.risks);
    });

    if (question.id === "dataSources" && Array.isArray(answer) && answer.length >= 4) {
      risks.dataRisk += 2;
      risks.dashboardNeed += 1;
      risks.aiNeed += 1;
    }
  });

  score = Math.max(0, Math.min(100, score));

  const mainRisk = chooseMainRisk(risks);
  const packageKey = mainRisk === "aiNeed" ? chooseMainRisk(risks, ["aiNeed"]) : mainRisk;
  const content = resultContent[packageKey] || resultContent.dataRisk;

  return {
    score,
    risks,
    mainRisk: packageKey,
    content,
    aiRelevant: risks.aiNeed >= 3 || mainRisk === "aiNeed",
    answers: { ...state.answers }
  };
}

function addRisks(target, source) {
  if (!source) return;
  Object.keys(source).forEach(key => {
    target[key] = (target[key] || 0) + source[key];
  });
}

function chooseMainRisk(risks, exclude = []) {
  let bestKey = "dataRisk";
  let bestValue = -1;

  riskPriority.forEach(key => {
    if (exclude.includes(key)) return;
    const value = risks[key] || 0;
    if (value > bestValue) {
      bestValue = value;
      bestKey = key;
    }
  });

  return bestKey;
}

function getScoreText(score) {
  if (score <= 30) {
    return "По вашим ответам можно предположить, что финансовая картина бизнеса сейчас недостаточно прозрачна.";
  }
  if (score <= 55) {
    return "Отдельные элементы финансового контроля уже есть, но система может быть фрагментарной.";
  }
  if (score <= 75) {
    return "Базовая финансовая отчетность уже есть. Следующий шаг — повысить регулярность и удобство аналитики.";
  }
  return "Финансовая система уже достаточно развита. Важны автоматизация, дашборды и контроль качества данных.";
}

function showResult() {
  const result = calculateResult();
  state.result = result;

  elements.result.classList.remove("hidden");
  elements.resultTitle.textContent = result.content.title;
  elements.scoreValue.textContent = result.score;
  elements.scoreBar.style.width = `${result.score}%`;
  elements.scoreText.textContent = getScoreText(result.score);
  elements.riskTitle.textContent = result.content.title;
  elements.riskText.textContent = result.content.riskText;
  elements.packageTitle.textContent = result.content.packageTitle;
  elements.packageIntro.textContent = result.content.intro;
  renderList(elements.packageList, result.content.bullets, "ul");
  renderList(elements.stepsList, result.content.steps, "ol");
  elements.aiResult.classList.toggle("hidden", !result.aiRelevant);

  elements.result.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderList(container, items) {
  container.innerHTML = "";
  items.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    container.appendChild(li);
  });
}

function restartQuiz() {
  state.index = 0;
  state.answers = {};
  state.result = null;
  elements.result.classList.add("hidden");
  elements.quizStart.classList.remove("hidden");
  elements.quizBody.classList.add("hidden");
  document.getElementById("diagnostic").scrollIntoView({ behavior: "smooth" });
}

function setupLeadForm() {
  // Форма вынесена в отдельное приложение — на странице её может не быть.
  if (!elements.leadForm) return;

  elements.leadForm.addEventListener("submit", event => {
    event.preventDefault();
    const formData = new FormData(elements.leadForm);
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const telegram = String(formData.get("telegram") || "").trim();
    const consent = formData.get("consent");

    if (!name || (!phone && !email && !telegram)) {
      setStatus("Заполните имя и хотя бы один способ связи: телефон, email или Telegram.", true);
      return;
    }

    if (!consent) {
      setStatus("Для отправки заявки нужно согласие на обработку персональных данных.", true);
      return;
    }

    const payload = {
      name,
      phone,
      email,
      telegram,
      comment: String(formData.get("comment") || "").trim(),
      consent: Boolean(consent),
      quizResult: state.result,
      result: state.result,
      source: "treeboxfree.online",
      createdAt: new Date().toISOString()
    };

    submitLead(payload);
  });
}


async function submitLead(payload) {
  setStatus("Отправляем заявку...", false);
  const submitButton = elements.leadForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    const response = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) {
      throw new Error(data.error || "Lead delivery failed");
    }

    setStatus("Заявка отправлена. Я свяжусь с вами после просмотра результата диагностики.", false);
    elements.leadForm.reset();
  } catch (error) {
    console.error("Lead submit error:", error);
    setStatus("Не удалось отправить заявку автоматически. Пожалуйста, напишите в Telegram или на email: irinavantukh@mail.ru", true);
  } finally {
    submitButton.disabled = false;
  }
}
function setStatus(message, isError) {
  elements.formStatus.textContent = message;
  elements.formStatus.style.color = isError ? "var(--danger)" : "var(--success)";
}


function setupDocumentCarousel() {
  const carousel = document.getElementById("documentCarousel");
  if (!carousel) return;

  const getStep = () => {
    const card = carousel.querySelector(".document-card");
    if (!card) return carousel.clientWidth;
    const styles = window.getComputedStyle(carousel);
    const gap = Number.parseFloat(styles.columnGap || styles.gap || "0") || 0;
    return card.getBoundingClientRect().width + gap;
  };

  document.querySelectorAll("[data-document-carousel]").forEach(button => {
    button.addEventListener("click", () => {
      const direction = button.dataset.documentCarousel === "prev" ? -1 : 1;
      carousel.scrollBy({ left: direction * getStep(), behavior: "smooth" });
    });
  });

  carousel.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    carousel.scrollBy({ left: (event.key === "ArrowLeft" ? -1 : 1) * getStep(), behavior: "smooth" });
  });
}
function setupModals() {
  document.querySelectorAll(".document-card").forEach(card => {
    card.addEventListener("click", () => {
      elements.modalTitle.textContent = card.dataset.modalTitle || "Документ";
      elements.modalText.textContent = card.dataset.modalText || "";
      elements.modal.classList.remove("hidden");
    });
  });

  elements.modalClose.addEventListener("click", closeModal);
  elements.modal.addEventListener("click", event => {
    if (event.target === elements.modal) closeModal();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
  });
}

function closeModal() {
  elements.modal.classList.add("hidden");
}

elements.startQuiz.addEventListener("click", startQuiz);
elements.nextQuestion.addEventListener("click", goNext);
elements.prevQuestion.addEventListener("click", goPrev);
elements.restartQuiz.addEventListener("click", restartQuiz);

setupLeadForm();
setupDocumentCarousel();
setupModals();

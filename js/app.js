import { hydrateIcons, icon } from "./icons.js";
import { defaultState, loadState, resetState, saveState } from "./storage.js";
import { Motion } from "./motion.js";

const DATA_PATHS = {
  metadata: "data/topic/metadata.json",
  months: "data/topic/months.json",
  lessons: "data/topic/lessons.json",
  quizzes: "data/topic/quizzes.json",
  examples: "data/topic/examples.json",
  references: "data/topic/references.json",
  revision: "data/topic/revision.json",
  sources: "data/topic/sources.json"
};

const app = {
  data: null,
  state: loadState(),
  ui: {
    referenceQuery: "",
    referenceModule: "all",
    revisionModule: "all",
    revisionDifficulty: "all",
    quizAnswers: {},
    quizSubmitted: {}
  }
};

const view = document.querySelector("#view");
const nav = document.querySelector("#nav");
const toastRegion = document.querySelector("#toast-region");

init();

async function init() {
  applyPreferences();
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  await loadContent();
  window.addEventListener("hashchange", render);
  document.body.addEventListener("click", onClick);
  document.body.addEventListener("change", onChange);
  render();
}

async function loadContent() {
  try {
    const entries = await Promise.all(
      Object.entries(DATA_PATHS).map(async ([key, path]) => {
        const response = await fetch(path);
        if (!response.ok) throw new Error(`${path} returned ${response.status}`);
        return [key, await response.json()];
      })
    );
    const data = Object.fromEntries(entries);
    data.lessonById = new Map(data.lessons.map((lesson) => [lesson.id, lesson]));
    data.quizById = new Map(data.quizzes.map((quiz) => [quiz.id, quiz]));
    data.exampleById = new Map(data.examples.map((example) => [example.id, example]));
    data.sourceById = new Map(data.sources.map((source) => [source.id, source]));
    data.referenceById = new Map(data.references.map((reference) => [reference.id, reference]));
    app.data = data;
    refreshBadges(false);
  } catch (error) {
    view.innerHTML = `
      <section class="empty-state">
        <h1>Content could not load</h1>
        <p>${escapeHtml(error.message)}</p>
      </section>
    `;
  }
}

function applyPreferences() {
  document.documentElement.dataset.theme = app.state.theme;
  document.body.dataset.theme = app.state.theme;
  document.body.dataset.mode = app.state.mode;
}

function render() {
  if (!app.data) return;
  applyPreferences();
  const route = getRoute();
  renderNav(route);

  if (route.section === "dashboard") renderDashboard();
  else if (route.section === "path") renderPath();
  else if (route.section === "lessons") renderLessons();
  else if (route.section === "lesson") renderLesson(route.id);
  else if (route.section === "quizzes") renderQuizzes();
  else if (route.section === "quiz") renderQuiz(route.id);
  else if (route.section === "references") renderReferences();
  else if (route.section === "revision") renderRevision();
  else renderNotFound();

  hydrateIcons(document);
  Motion.enter(view);
  resetScroll();
  document.querySelector("#app-main")?.focus({ preventScroll: true });
}

function resetScroll() {
  window.scrollTo(0, 0);
  requestAnimationFrame(() => window.scrollTo(0, 0));
  window.setTimeout(() => window.scrollTo(0, 0), 60);
}

function getRoute() {
  const raw = window.location.hash.replace(/^#\/?/, "") || "dashboard";
  const [section, id] = raw.split("/");
  return { section, id };
}

function renderNav(route) {
  nav.innerHTML = app.data.metadata.navigation.map((item) => {
    const current = item.route === route.section || (route.section === "lesson" && item.route === "lessons") || (route.section === "quiz" && item.route === "quizzes");
    return `
      <a class="nav-item" href="#/${item.route}" ${current ? 'aria-current="page"' : ""}>
        <span data-icon="${item.icon}"></span>
        ${escapeHtml(item.label)}
      </a>
    `;
  }).join("");
}

function renderDashboard() {
  const { metadata, lessons, quizzes, revision } = app.data;
  const completed = app.state.completedLessons.length;
  const totalLessons = lessons.length;
  const quizCount = Object.keys(app.state.quizScores).length;
  const progress = percent(completed, totalLessons);
  const nextLesson = findNextLesson();
  const level = getLevel();
  const nextLevel = getNextLevel();
  const revisionDone = app.state.revisionCompleted.length;

  view.innerHTML = `
    <div class="view-stack">
      <section class="hero-band">
        <div class="hero-content">
          <span class="eyebrow"><span data-icon="layers"></span>${escapeHtml(metadata.kicker)}</span>
          <h1>${escapeHtml(metadata.topic)}</h1>
          <p class="hero-copy">${escapeHtml(metadata.tagline)}</p>
          <div class="actions">
            ${nextLesson ? buttonLink(`#/${`lesson/${nextLesson.id}`}`, "play", `Continue: ${nextLesson.title}`, "primary-button") : buttonLink("#/revision", "check", "Open revision", "primary-button")}
            ${buttonLink("#/path", "map", "Learning path", "secondary-button")}
            ${buttonLink("#/references", "refs", "References", "secondary-button")}
          </div>
        </div>
        <figure class="hero-art" aria-label="Docker and Kubernetes visual map">
          <img src="assets/cloud-native-lab.svg" alt="Illustrated Docker build flow connected to a Kubernetes cluster">
        </figure>
      </section>

      <section class="stats-grid" aria-label="Progress summary">
        ${statCard("Path progress", `${progress}%`, `${completed} of ${totalLessons} lessons complete`)}
        ${statCard("Quiz record", `${quizCount}/${quizzes.length}`, "completed quizzes")}
        ${app.state.mode === "game" ? statCard("Level", `${level.level}`, `${level.title} with ${app.state.xp} XP`) : statCard("Mode", "Story", "calm progress tracking")}
        ${statCard("Revision", `${revisionDone}/${revision.flashcards.length}`, "flashcards reviewed")}
      </section>

      <section class="content-grid">
        <div class="panel">
          <div class="section-heading">
            <div>
              <h2>Current Track</h2>
              <p>${nextLesson ? escapeHtml(nextLesson.summary) : "Every lesson is complete. Revision and quizzes stay available."}</p>
            </div>
            <span class="pill brand">${completed} lessons</span>
          </div>
          <div class="progress-shell" aria-label="Overall progress">
            <span class="progress-fill" style="--progress:${progress}%"></span>
          </div>
          <div class="lesson-grid" style="margin-top: 18px;">
            ${lessons.slice(0, 4).map((lesson) => lessonCard(lesson)).join("")}
          </div>
        </div>

        <aside class="side-stack">
          <div class="panel game-only">
            <h2>XP Board</h2>
            <p>Level ${level.level}: ${escapeHtml(level.title)}</p>
            <div class="progress-shell" aria-label="Level progress">
              <span class="progress-fill" style="--progress:${levelProgress()}%"></span>
            </div>
            <p class="fineprint">${nextLevel ? `${Math.max(0, nextLevel.minXp - app.state.xp)} XP to ${nextLevel.title}` : "Top level reached"}</p>
          </div>
          <div class="panel">
            <h2>Badges</h2>
            <div class="badge-grid">
              ${metadata.badges.slice(0, 4).map((badge) => badgeCard(badge)).join("")}
            </div>
          </div>
        </aside>
      </section>
    </div>
  `;
}

function renderPath() {
  const modules = app.data.months.map((month, index) => {
    const lessons = app.data.lessons.filter((lesson) => lesson.monthId === month.id);
    const completeCount = lessons.filter((lesson) => app.state.completedLessons.includes(lesson.id)).length;
    return `
      <article class="module-card">
        <header class="module-header">
          <span class="module-index">${index + 1}</span>
          <div>
            <h2>${escapeHtml(month.title)}</h2>
            <p>${escapeHtml(month.description)}</p>
          </div>
          <span class="pill brand">${percent(completeCount, lessons.length)}%</span>
        </header>
        <div class="progress-shell">
          <span class="progress-fill" style="--progress:${percent(completeCount, lessons.length)}%"></span>
        </div>
        <div class="lesson-grid">
          ${lessons.map((lesson) => lessonCard(lesson)).join("")}
        </div>
      </article>
    `;
  }).join("");

  view.innerHTML = `
    <div class="view-stack">
      ${pageHeader("Learning Path", "A four-part path from container basics to Kubernetes operations.", "map")}
      <section class="module-stack">${modules}</section>
    </div>
  `;
}

function renderLessons() {
  view.innerHTML = `
    <div class="view-stack">
      ${pageHeader("Lessons", "Readable modules with examples, diagrams, source attribution, and linked quizzes.", "book")}
      <section class="lesson-grid">
        ${app.data.lessons.map((lesson) => lessonCard(lesson)).join("")}
      </section>
    </div>
  `;
}

function renderLesson(id) {
  const lesson = app.data.lessonById.get(id);
  if (!lesson) return renderNotFound();
  const completed = app.state.completedLessons.includes(lesson.id);
  const quiz = app.data.quizById.get(lesson.quizId);
  const examples = lesson.exampleIds.map((exampleId) => app.data.exampleById.get(exampleId)).filter(Boolean);
  const references = lesson.references.map((refId) => app.data.referenceById.get(refId)).filter(Boolean);

  view.innerHTML = `
    <div class="view-stack">
      <section class="detail-header">
        <div>
          <div class="pill-row">
            <span class="pill brand">${escapeHtml(lesson.month)}</span>
            <span class="pill">${escapeHtml(lesson.difficulty)}</span>
            <span class="pill">${escapeHtml(lesson.readingTime)}</span>
            <span class="pill ${completed ? "success" : "warning"}">${completed ? "Completed" : "In progress"}</span>
          </div>
          <h1>${escapeHtml(lesson.title)}</h1>
          <p>${escapeHtml(lesson.summary)}</p>
        </div>
        <div class="actions">
          <button class="primary-button" type="button" data-action="complete-lesson" data-lesson-id="${lesson.id}" ${completed ? "disabled" : ""}>
            <span data-icon="check"></span>${completed ? "Completed" : "Mark as read"}
          </button>
          ${quiz ? buttonLink(`#/${`quiz/${quiz.id}`}`, "quiz", "Open quiz", "secondary-button") : ""}
        </div>
      </section>

      <section class="lesson-layout">
        <article class="lesson-article">
          <section class="lesson-section">
            <h2>Objectives</h2>
            ${list(lesson.objectives)}
          </section>
          ${lesson.sections.map((section) => lessonSection(section)).join("")}
          ${examples.map((example) => exampleCard(example)).join("")}
          <section class="lesson-section">
            <h2>Compact Summary</h2>
            <p>${escapeHtml(lesson.revisionSummary)}</p>
            <h3>Key Points</h3>
            ${list(lesson.keyPoints)}
          </section>
        </article>

        <aside class="side-stack">
          <div class="panel game-only">
            <h2>Completion Reward</h2>
            <p>${completed ? "XP already awarded for this lesson." : `${app.data.metadata.xp.lessonComplete} XP in Game Mode.`}</p>
          </div>
          <div class="panel">
            <h2>Related References</h2>
            <div class="list-clean">
              ${references.map((reference) => `<a class="ghost-button" href="#/references" data-ref-target="${reference.id}">${escapeHtml(reference.term)}</a>`).join("")}
            </div>
          </div>
          <div class="panel">
            <h2>Sources</h2>
            ${sourceList(lesson.sources)}
          </div>
        </aside>
      </section>
    </div>
  `;
}

function renderQuizzes() {
  view.innerHTML = `
    <div class="view-stack">
      ${pageHeader("Quizzes", "Self-checks with explanations and saved scores.", "quiz")}
      <section class="quiz-grid">
        ${app.data.quizzes.map((quiz) => quizCard(quiz)).join("")}
      </section>
    </div>
  `;
}

function renderQuiz(id) {
  const quiz = app.data.quizById.get(id);
  if (!quiz) return renderNotFound();
  const lesson = app.data.lessonById.get(quiz.lessonId);
  const answers = app.ui.quizAnswers[quiz.id] || {};
  const submitted = Boolean(app.ui.quizSubmitted[quiz.id]);
  const result = submitted ? calculateQuizScore(quiz, answers) : null;
  const best = app.state.quizScores[quiz.id];

  view.innerHTML = `
    <div class="view-stack">
      <section class="detail-header">
        <div>
          <div class="pill-row">
            <span class="pill brand">${escapeHtml(quiz.module)}</span>
            <span class="pill">${quiz.questions.length} questions</span>
            ${best ? `<span class="pill success">Best ${best.score}%</span>` : '<span class="pill warning">Not completed</span>'}
          </div>
          <h1>${escapeHtml(quiz.title)}</h1>
          <p>${escapeHtml(quiz.description)}</p>
        </div>
        <div class="actions">
          ${lesson ? buttonLink(`#/${`lesson/${lesson.id}`}`, "book", "Lesson", "secondary-button") : ""}
        </div>
      </section>

      <section class="lesson-layout">
        <article class="lesson-article">
          ${quiz.questions.map((question, index) => quizQuestion(quiz, question, index, answers, submitted)).join("")}
          <div class="quiz-actions">
            <div>
              ${submitted ? `<h2>Score: ${result.score}%</h2><p>${result.correct} of ${quiz.questions.length} correct.</p>` : "<p>Answer each question, then submit for explanations.</p>"}
            </div>
            <div class="actions">
              ${submitted ? '<button class="secondary-button" type="button" data-action="retry-quiz" data-quiz-id="' + quiz.id + '"><span data-icon="refresh"></span>Retry</button>' : ""}
              <button class="primary-button" type="button" data-action="submit-quiz" data-quiz-id="${quiz.id}">
                <span data-icon="check"></span>${submitted ? "Save score" : "Submit"}
              </button>
            </div>
          </div>
        </article>

        <aside class="side-stack">
          <div class="panel game-only">
            <h2>Quiz Reward</h2>
            <p>Game Mode awards XP once for each quiz attempt that reaches the finish line.</p>
          </div>
          <div class="panel">
            <h2>Source Trail</h2>
            ${sourceList(quiz.sources)}
          </div>
        </aside>
      </section>
    </div>
  `;
}

function renderReferences() {
  const modules = ["all", ...app.data.months.map((month) => month.id)];
  const filtered = app.data.references.filter((reference) => {
    const query = app.ui.referenceQuery.trim().toLowerCase();
    const moduleMatch = app.ui.referenceModule === "all" || reference.monthId === app.ui.referenceModule;
    const queryMatch = !query || [reference.term, reference.definition, reference.details, ...(reference.tags || [])].join(" ").toLowerCase().includes(query);
    return moduleMatch && queryMatch;
  });

  view.innerHTML = `
    <div class="view-stack">
      ${pageHeader("References", "Glossary, core concepts, command patterns, and source links in one searchable section.", "refs")}
      <section class="toolbar">
        <div class="filter-row">
          <div class="filter-control">
            <label for="reference-search">Search</label>
            <input id="reference-search" type="search" value="${escapeAttribute(app.ui.referenceQuery)}" placeholder="Search references">
          </div>
          <div class="filter-control">
            <label for="reference-module">Module</label>
            <select id="reference-module">
              ${modules.map((moduleId) => `<option value="${moduleId}" ${app.ui.referenceModule === moduleId ? "selected" : ""}>${escapeHtml(moduleLabel(moduleId))}</option>`).join("")}
            </select>
          </div>
        </div>
        <span class="pill brand">${filtered.length} entries</span>
      </section>
      <section class="reference-grid">
        ${filtered.map((reference) => referenceCard(reference)).join("") || empty("No references match the current filters.")}
      </section>
      <section class="panel">
        <h2>Source Library</h2>
        <div class="source-grid">
          ${app.data.sources.map((source) => sourceCard(source)).join("")}
        </div>
      </section>
    </div>
  `;

  document.querySelector("#reference-search")?.addEventListener("input", (event) => {
    app.ui.referenceQuery = event.target.value;
    renderReferences();
    hydrateIcons(document);
  });
  document.querySelector("#reference-module")?.addEventListener("change", (event) => {
    app.ui.referenceModule = event.target.value;
    renderReferences();
    hydrateIcons(document);
  });
}

function renderRevision() {
  const revision = app.data.revision;
  const modules = ["all", ...app.data.months.map((month) => month.id)];
  const difficulties = ["all", "Beginner", "Intermediate", "Advanced"];
  const cards = revision.flashcards.filter((card) => {
    const moduleMatch = app.ui.revisionModule === "all" || card.monthId === app.ui.revisionModule;
    const difficultyMatch = app.ui.revisionDifficulty === "all" || card.difficulty === app.ui.revisionDifficulty;
    return moduleMatch && difficultyMatch;
  });

  view.innerHTML = `
    <div class="view-stack">
      ${pageHeader("Revision", "Cheat sheets and flashcards for fast recall.", "refresh")}
      <section class="panel">
        <div class="section-heading">
          <div>
            <h2>Cheat Sheet</h2>
            <p>${escapeHtml(revision.summary)}</p>
          </div>
          <span class="pill brand">${app.state.revisionCompleted.length}/${revision.flashcards.length} reviewed</span>
        </div>
        <div class="reference-grid">
          ${revision.cheatSheet.map((section) => `
            <article class="revision-card">
              <h3>${escapeHtml(section.title)}</h3>
              ${list(section.points)}
            </article>
          `).join("")}
        </div>
      </section>

      <section class="toolbar">
        <div class="filter-row">
          <div class="filter-control">
            <label for="revision-module">Module</label>
            <select id="revision-module">
              ${modules.map((moduleId) => `<option value="${moduleId}" ${app.ui.revisionModule === moduleId ? "selected" : ""}>${escapeHtml(moduleLabel(moduleId))}</option>`).join("")}
            </select>
          </div>
          <div class="filter-control">
            <label for="revision-difficulty">Difficulty</label>
            <select id="revision-difficulty">
              ${difficulties.map((difficulty) => `<option value="${difficulty}" ${app.ui.revisionDifficulty === difficulty ? "selected" : ""}>${escapeHtml(difficulty)}</option>`).join("")}
            </select>
          </div>
        </div>
        <span class="pill brand">${cards.length} cards</span>
      </section>

      <section class="revision-grid">
        ${cards.map((card) => revisionCard(card)).join("") || empty("No revision cards match the current filters.")}
      </section>
    </div>
  `;

  document.querySelector("#revision-module")?.addEventListener("change", (event) => {
    app.ui.revisionModule = event.target.value;
    renderRevision();
    hydrateIcons(document);
  });
  document.querySelector("#revision-difficulty")?.addEventListener("change", (event) => {
    app.ui.revisionDifficulty = event.target.value;
    renderRevision();
    hydrateIcons(document);
  });
}

function renderNotFound() {
  view.innerHTML = empty("That page does not exist yet.");
}

function onClick(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;

  if (action === "toggle-theme") {
    app.state.theme = app.state.theme === "dark" ? "light" : "dark";
    saveAndRender();
    toast(`Theme set to ${app.state.theme}.`);
  }

  if (action === "set-mode") {
    app.state.mode = target.dataset.modeValue;
    saveAndRender();
    toast(`${titleCase(app.state.mode)} Mode active.`);
  }

  if (action === "complete-lesson") {
    completeLesson(target.dataset.lessonId);
  }

  if (action === "submit-quiz") {
    submitQuiz(target.dataset.quizId);
  }

  if (action === "retry-quiz") {
    const quizId = target.dataset.quizId;
    app.ui.quizAnswers[quizId] = {};
    app.ui.quizSubmitted[quizId] = false;
    render();
  }

  if (action === "toggle-flashcard") {
    const card = target.closest(".flashcard");
    card.dataset.open = card.dataset.open === "true" ? "false" : "true";
  }

  if (action === "complete-revision") {
    completeRevision(target.dataset.cardId);
  }

  if (action === "reset-progress") {
    app.state = resetState();
    saveAndRender();
    toast("Progress reset.");
  }
}

function onChange(event) {
  const input = event.target;
  if (!input.matches("input[type='radio'][data-quiz-id]")) return;
  const quizId = input.dataset.quizId;
  app.ui.quizAnswers[quizId] = app.ui.quizAnswers[quizId] || {};
  app.ui.quizAnswers[quizId][input.dataset.questionIndex] = Number(input.value);
}

function completeLesson(lessonId) {
  const lesson = app.data.lessonById.get(lessonId);
  if (!lesson || app.state.completedLessons.includes(lessonId)) return;
  app.state.completedLessons.push(lessonId);
  awardXp(`lesson:${lessonId}`, app.data.metadata.xp.lessonComplete, "Lesson XP awarded.");
  refreshBadges(true);
  saveState(app.state);
  Motion.celebrate();
  toast(`${lesson.title} completed.`);
  render();
}

function submitQuiz(quizId) {
  const quiz = app.data.quizById.get(quizId);
  if (!quiz) return;
  const answers = app.ui.quizAnswers[quizId] || {};
  if (Object.keys(answers).length < quiz.questions.length) {
    toast("Answer every question before submitting.");
    return;
  }
  const result = calculateQuizScore(quiz, answers);
  const previous = app.state.quizScores[quizId];
  if (!previous || result.score > previous.score) {
    app.state.quizScores[quizId] = { score: result.score, completedAt: new Date().toISOString() };
  }
  app.ui.quizSubmitted[quizId] = true;
  const xp = Math.round(app.data.metadata.xp.quizBase + result.score * app.data.metadata.xp.quizScoreMultiplier);
  awardXp(`quiz:${quizId}`, xp, "Quiz XP awarded.");
  refreshBadges(true);
  saveState(app.state);
  if (result.score >= 80) Motion.celebrate();
  toast(`Quiz score: ${result.score}%.`);
  render();
}

function completeRevision(cardId) {
  if (!cardId || app.state.revisionCompleted.includes(cardId)) return;
  app.state.revisionCompleted.push(cardId);
  awardXp(`revision:${cardId}`, app.data.metadata.xp.revisionCard, "Revision XP awarded.");
  refreshBadges(true);
  saveState(app.state);
  toast("Revision card reviewed.");
  render();
}

function awardXp(eventId, amount, message) {
  if (app.state.mode !== "game") return;
  if (app.state.xpEvents.includes(eventId)) return;
  app.state.xpEvents.push(eventId);
  app.state.xp += amount;
  toast(`${message} +${amount} XP`);
}

function refreshBadges(announce) {
  const earned = [];
  const completedLessons = new Set(app.state.completedLessons);
  const quizScores = Object.values(app.state.quizScores);
  const dockerLessons = app.data.lessons.filter((lesson) => lesson.monthId === "month-1" || lesson.monthId === "month-2");
  const k8sLessons = app.data.lessons.filter((lesson) => lesson.monthId === "month-3" || lesson.monthId === "month-4");

  if (completedLessons.size >= 1) earned.push("first-container");
  if (dockerLessons.every((lesson) => completedLessons.has(lesson.id))) earned.push("image-builder");
  if (quizScores.length >= 1) earned.push("quiz-spark");
  if (quizScores.some((score) => score.score === 100)) earned.push("perfect-rollout");
  if (k8sLessons.every((lesson) => completedLessons.has(lesson.id))) earned.push("cluster-navigator");
  if (completedLessons.size === app.data.lessons.length && quizScores.length === app.data.quizzes.length) earned.push("cloud-native-finisher");

  const newlyEarned = earned.filter((badge) => !app.state.badges.includes(badge));
  app.state.badges = earned;
  if (announce && newlyEarned.length) {
    newlyEarned.forEach((badgeId) => {
      const badge = app.data.metadata.badges.find((entry) => entry.id === badgeId);
      if (badge) toast(`Badge unlocked: ${badge.name}`);
    });
  }
}

function calculateQuizScore(quiz, answers) {
  const correct = quiz.questions.reduce((count, question, index) => count + (answers[index] === question.answer ? 1 : 0), 0);
  return { correct, score: Math.round((correct / quiz.questions.length) * 100) };
}

function findNextLesson() {
  return app.data.lessons.find((lesson) => !app.state.completedLessons.includes(lesson.id));
}

function getLevel() {
  return app.data.metadata.levels.reduce((current, level) => app.state.xp >= level.minXp ? level : current, app.data.metadata.levels[0]);
}

function getNextLevel() {
  return app.data.metadata.levels.find((level) => level.minXp > app.state.xp);
}

function levelProgress() {
  const current = getLevel();
  const next = getNextLevel();
  if (!next) return 100;
  return Math.min(100, Math.round(((app.state.xp - current.minXp) / (next.minXp - current.minXp)) * 100));
}

function saveAndRender() {
  saveState(app.state);
  render();
}

function lessonCard(lesson) {
  const completed = app.state.completedLessons.includes(lesson.id);
  const next = findNextLesson()?.id === lesson.id;
  const status = completed ? "Completed" : next ? "In Progress" : "Not Started";
  const dot = completed ? "complete" : next ? "progress" : "";
  return `
    <a class="lesson-card" href="#/lesson/${lesson.id}">
      <div class="card-row">
        <span class="pill ${completed ? "success" : next ? "warning" : ""}">
          <span class="status-dot ${dot}"></span>${status}
        </span>
        <span class="pill">${escapeHtml(lesson.readingTime)}</span>
      </div>
      <strong class="card-title">${escapeHtml(lesson.title)}</strong>
      <p>${escapeHtml(lesson.summary)}</p>
      <div class="pill-row">
        <span class="pill brand">${escapeHtml(lesson.month)}</span>
        <span class="pill">${escapeHtml(lesson.difficulty)}</span>
      </div>
    </a>
  `;
}

function quizCard(quiz) {
  const score = app.state.quizScores[quiz.id]?.score;
  return `
    <a class="quiz-card" href="#/quiz/${quiz.id}">
      <div class="card-row">
        <span class="pill brand">${escapeHtml(quiz.module)}</span>
        <span class="pill ${score === undefined ? "warning" : "success"}">${score === undefined ? "Open" : `${score}%`}</span>
      </div>
      <strong class="card-title">${escapeHtml(quiz.title)}</strong>
      <p>${escapeHtml(quiz.description)}</p>
      <span class="pill">${quiz.questions.length} questions</span>
    </a>
  `;
}

function lessonSection(section) {
  return `
    <section class="lesson-section">
      <h2>${escapeHtml(section.heading)}</h2>
      ${section.body.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
      ${section.visual ? visualCard(section.visual) : ""}
    </section>
  `;
}

function visualCard(visual) {
  const nodes = visual.nodes || ["Build", "Ship", "Run"];
  return `
    <div class="visual-card">
      <div class="meta-row">
        <span class="pill brand">${escapeHtml(visual.type)}</span>
        <strong>${escapeHtml(visual.title)}</strong>
      </div>
      <div class="concept-map" aria-label="${escapeAttribute(visual.title)}">
        ${nodes.map((node, index) => `<span class="concept-node ${index === 1 ? "accent" : ""}">${escapeHtml(node)}</span>`).join("")}
      </div>
      <p>${escapeHtml(visual.description)}</p>
    </div>
  `;
}

function exampleCard(example) {
  return `
    <section class="example-card">
      <div class="meta-row">
        <span class="pill brand"><span data-icon="code"></span>Example</span>
        <span class="pill">${escapeHtml(example.tool)}</span>
      </div>
      <h2>${escapeHtml(example.title)}</h2>
      <p>${escapeHtml(example.description)}</p>
      <pre class="code-block"><code>${escapeHtml(example.code)}</code></pre>
      <p>${escapeHtml(example.explanation)}</p>
    </section>
  `;
}

function quizQuestion(quiz, question, index, answers, submitted) {
  return `
    <section class="quiz-question">
      <div class="pill-row">
        <span class="pill">${escapeHtml(question.type)}</span>
        <span class="pill">Question ${index + 1}</span>
      </div>
      <h2>${escapeHtml(question.prompt)}</h2>
      <div class="answer-list" role="radiogroup" aria-label="Question ${index + 1}">
        ${question.choices.map((choice, choiceIndex) => {
          const checked = answers[index] === choiceIndex;
          const resultClass = submitted && choiceIndex === question.answer ? "correct" : submitted && checked ? "incorrect" : "";
          return `
            <label class="answer-row ${resultClass}">
              <input type="radio" name="${quiz.id}-${index}" data-quiz-id="${quiz.id}" data-question-index="${index}" value="${choiceIndex}" ${checked ? "checked" : ""}>
              <span>${escapeHtml(choice)}</span>
            </label>
          `;
        }).join("")}
      </div>
      ${submitted ? `<div class="feedback">${escapeHtml(question.explanation)}</div>` : ""}
    </section>
  `;
}

function referenceCard(reference) {
  return `
    <article class="reference-card" id="ref-${reference.id}">
      <div class="card-row">
        <span class="pill brand">${escapeHtml(moduleLabel(reference.monthId))}</span>
        <span class="pill">${escapeHtml(reference.category)}</span>
      </div>
      <strong class="card-title">${escapeHtml(reference.term)}</strong>
      <p>${escapeHtml(reference.definition)}</p>
      <p>${escapeHtml(reference.details)}</p>
      ${sourceList(reference.sources)}
    </article>
  `;
}

function revisionCard(card) {
  const done = app.state.revisionCompleted.includes(card.id);
  return `
    <article class="revision-card flashcard" data-open="false">
      <div class="card-row">
        <span class="pill brand">${escapeHtml(moduleLabel(card.monthId))}</span>
        <span class="pill ${done ? "success" : "warning"}">${done ? "Reviewed" : card.difficulty}</span>
      </div>
      <strong class="card-title">${escapeHtml(card.prompt)}</strong>
      <div class="flash-answer">${escapeHtml(card.answer)}</div>
      <div class="actions">
        <button class="secondary-button" type="button" data-action="toggle-flashcard">
          <span data-icon="book"></span>Show answer
        </button>
        <button class="primary-button" type="button" data-action="complete-revision" data-card-id="${card.id}" ${done ? "disabled" : ""}>
          <span data-icon="check"></span>${done ? "Reviewed" : "Mark reviewed"}
        </button>
      </div>
    </article>
  `;
}

function sourceCard(source) {
  return `
    <article class="source-card">
      <span class="pill brand">${escapeHtml(source.publisher)}</span>
      <strong class="card-title">${escapeHtml(source.title)}</strong>
      <p>${escapeHtml(source.description)}</p>
      <a class="ghost-button" href="${escapeAttribute(source.url)}" target="_blank" rel="noopener">
        <span data-icon="link"></span>Open source
      </a>
    </article>
  `;
}

function badgeCard(badge) {
  const earned = app.state.badges.includes(badge.id);
  return `
    <article class="badge-card ${earned ? "" : "locked"}">
      <span class="badge-icon">${escapeHtml(badge.mark)}</span>
      <strong>${escapeHtml(badge.name)}</strong>
      <p>${escapeHtml(badge.description)}</p>
      <span class="pill ${earned ? "success" : "warning"}">${earned ? "Unlocked" : "Locked"}</span>
    </article>
  `;
}

function statCard(label, value, detail) {
  return `
    <article class="stat-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      <p class="fineprint">${escapeHtml(detail)}</p>
    </article>
  `;
}

function pageHeader(title, copy, iconName) {
  return `
    <section class="detail-header">
      <div>
        <span class="eyebrow"><span data-icon="${iconName}"></span>${escapeHtml(app.data.metadata.topic)}</span>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(copy)}</p>
      </div>
    </section>
  `;
}

function sourceList(sourceIds) {
  if (!sourceIds?.length) return "<p>No source links listed.</p>";
  return `
    <ul class="list-clean">
      ${sourceIds.map((sourceId) => {
        const source = app.data.sourceById.get(sourceId);
        if (!source) return "";
        return `<li><a href="${escapeAttribute(source.url)}" target="_blank" rel="noopener">${escapeHtml(source.title)}</a></li>`;
      }).join("")}
    </ul>
  `;
}

function list(items) {
  return `<ul class="list-clean">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function buttonLink(href, iconName, label, className) {
  return `<a class="${className}" href="${href}"><span data-icon="${iconName}"></span>${escapeHtml(label)}</a>`;
}

function moduleLabel(moduleId) {
  if (moduleId === "all") return "All";
  return app.data.months.find((month) => month.id === moduleId)?.title || moduleId;
}

function percent(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

function empty(message) {
  return `<section class="empty-state"><h2>${escapeHtml(message)}</h2></section>`;
}

function toast(message) {
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  toastRegion.append(node);
  Motion.pulse(node);
  window.setTimeout(() => node.remove(), 3200);
}

function titleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

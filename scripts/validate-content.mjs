import { readFile } from "node:fs/promises";

const files = {
  metadata: "data/topic/metadata.json",
  months: "data/topic/months.json",
  lessons: "data/topic/lessons.json",
  quizzes: "data/topic/quizzes.json",
  examples: "data/topic/examples.json",
  references: "data/topic/references.json",
  revision: "data/topic/revision.json",
  sources: "data/topic/sources.json"
};

const data = Object.fromEntries(
  await Promise.all(
    Object.entries(files).map(async ([key, file]) => [key, JSON.parse(await readFile(file, "utf8"))])
  )
);

const errors = [];
const ids = {
  months: new Set(data.months.map((item) => item.id)),
  lessons: new Set(data.lessons.map((item) => item.id)),
  quizzes: new Set(data.quizzes.map((item) => item.id)),
  examples: new Set(data.examples.map((item) => item.id)),
  references: new Set(data.references.map((item) => item.id)),
  sources: new Set(data.sources.map((item) => item.id)),
  badges: new Set(data.metadata.badges.map((item) => item.id)),
  flashcards: new Set(data.revision.flashcards.map((item) => item.id))
};

checkUnique("months", data.months);
checkUnique("lessons", data.lessons);
checkUnique("quizzes", data.quizzes);
checkUnique("examples", data.examples);
checkUnique("references", data.references);
checkUnique("sources", data.sources);
checkUnique("badges", data.metadata.badges);
checkUnique("flashcards", data.revision.flashcards);

for (const lesson of data.lessons) {
  requireRef(ids.months, lesson.monthId, `Lesson ${lesson.id} has an unknown monthId.`);
  requireRef(ids.quizzes, lesson.quizId, `Lesson ${lesson.id} has an unknown quizId.`);
  for (const exampleId of lesson.exampleIds) requireRef(ids.examples, exampleId, `Lesson ${lesson.id} has an unknown example.`);
  for (const referenceId of lesson.references) requireRef(ids.references, referenceId, `Lesson ${lesson.id} has an unknown reference.`);
  for (const sourceId of lesson.sources) requireRef(ids.sources, sourceId, `Lesson ${lesson.id} has an unknown source.`);
}

for (const quiz of data.quizzes) {
  requireRef(ids.lessons, quiz.lessonId, `Quiz ${quiz.id} has an unknown lessonId.`);
  for (const sourceId of quiz.sources) requireRef(ids.sources, sourceId, `Quiz ${quiz.id} has an unknown source.`);
  for (const [index, question] of quiz.questions.entries()) {
    if (!Array.isArray(question.choices) || question.choices.length < 2) {
      errors.push(`Quiz ${quiz.id} question ${index + 1} needs at least two choices.`);
    }
    if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer >= question.choices.length) {
      errors.push(`Quiz ${quiz.id} question ${index + 1} has an invalid answer index.`);
    }
  }
}

for (const reference of data.references) {
  requireRef(ids.months, reference.monthId, `Reference ${reference.id} has an unknown monthId.`);
  for (const sourceId of reference.sources) requireRef(ids.sources, sourceId, `Reference ${reference.id} has an unknown source.`);
}

for (const card of data.revision.flashcards) {
  requireRef(ids.months, card.monthId, `Flashcard ${card.id} has an unknown monthId.`);
  requireRef(ids.lessons, card.lessonId, `Flashcard ${card.id} has an unknown lessonId.`);
}

for (const source of data.sources) {
  if (!source.url?.startsWith("https://")) errors.push(`Source ${source.id} should use an HTTPS URL.`);
}

if (errors.length) {
  console.error("Content validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Validated ${data.lessons.length} lessons, ${data.quizzes.length} quizzes, ${data.references.length} references, and ${data.sources.length} sources.`);

function checkUnique(name, collection) {
  const seen = new Set();
  for (const item of collection) {
    if (!item.id) errors.push(`${name} contains an item without an id.`);
    if (seen.has(item.id)) errors.push(`${name} contains duplicate id ${item.id}.`);
    seen.add(item.id);
  }
}

function requireRef(set, id, message) {
  if (!set.has(id)) errors.push(message);
}

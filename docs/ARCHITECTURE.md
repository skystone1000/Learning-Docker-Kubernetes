# Architecture

## Overall App

The site is a static single-page app. `index.html` loads `styles.css` and `js/app.js`. The app uses hash routes such as `#/dashboard`, `#/lesson/container-foundations`, and `#/quiz/quiz-container-foundations`, so it works on GitHub Pages without server-side route rewrites.

There is no backend, database, API server, authentication server, or paid hosted service.

## Routing And Navigation

Navigation is declared in `data/topic/metadata.json`. `js/app.js` reads the current hash, renders the matching view, and marks the active navigation item. Lesson and quiz detail pages use ids in the URL.

## Content Data

Content is stored under `data/topic`:

```txt
metadata.json
months.json
lessons.json
quizzes.json
examples.json
references.json
revision.json
sources.json
```

Lessons reference examples, quizzes, references, and sources by id. The renderer resolves those ids after loading all JSON files.

## Loading Model

The app loads JSON with `fetch` at startup. After loading, it builds in-memory maps such as `lessonById`, `quizById`, `exampleById`, `referenceById`, and `sourceById`.

`scripts/validate-content.mjs` checks that referenced ids exist and that quiz answers are valid.

## GitHub Pages Deployment

The app uses relative paths and hash routing. Deploy the repository root through GitHub Pages. `.nojekyll` is included so GitHub Pages serves files directly.

## Progress And localStorage

Progress is stored in localStorage under `dockube-learning-state-v1`.

Tracked values:

- `theme`
- `mode`
- `completedLessons`
- `quizScores`
- `xp`
- `badges`
- `revisionCompleted`
- `xpEvents`

XP events prevent awarding duplicate XP for the same lesson, quiz, or revision card.

## Theme System

Themes are CSS variables defined in `styles.css`. The selected theme is persisted in localStorage and applied through `data-theme` attributes.

## Animation System

`js/motion.js` is a small dependency-free motion layer built on CSS animations and the Web Animations API. It handles view entry transitions, toast pulses, progress motion, and completion celebrations.

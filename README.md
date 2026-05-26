# Learning Docker Kubernetes

A fully static learning website for Docker and Kubernetes. It is designed for GitHub Pages and uses plain HTML, CSS, and JavaScript with modular JSON content.

## Run Locally

```bash
npm run start
```

Then open `http://127.0.0.1:5173`.

## Validate Content

```bash
npm run build
```

This project has no compile step. The build command validates the topic data, quiz links, source references, and revision cards.

## Deploy To GitHub Pages

Use GitHub Pages with the repository root as the publishing source. The site is static and includes `.nojekyll`, so no backend, database, serverless function, or paid hosted service is required.

## Content

Topic data lives in `data/topic`. Lessons, quizzes, examples, references, sources, and revision material are separated from the UI so the subject can be replaced later without rewriting the rendering logic.

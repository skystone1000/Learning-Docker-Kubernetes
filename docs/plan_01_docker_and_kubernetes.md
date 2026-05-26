Build a modern static learning website for the topic: Docker and Kubernetes.

The website should be fully hostable on **GitHub Pages** and must use only static frontend technologies: HTML, CSS, JavaScript, or a frontend framework that can export/build to static files. Do not require a backend, database, authentication server, API server, or paid hosted service.

## Core Goal

Create an engaging, modular, visually rich learning platform where users can learn Docker and Kubernetes through structured lessons, examples, references, quizzes, progress tracking, and revision material.

The content topic should be editable and replaceable later without rewriting the app logic.

---

## Technical Requirements

- The site must be deployable to GitHub Pages.
- Use static HTML/CSS/JS or a static-friendly framework such as React, Vite, Astro, Vue, Svelte, or plain JavaScript.
- If using a framework, configure it properly for GitHub Pages deployment.
- Use clean, modern UI inspired by **21st.dev** components: polished cards, clean spacing, smooth interactions, modern buttons, tabs, toggles, progress indicators, badges, and dashboards.
- Use modular code organization.
- Separate content data from UI logic.
- Store learning content in an independent directory such as:

```txt
/data
  /topic
    metadata.json
    sources.json
    references.json
    revision.json
    /months
    /lessons
    /quizzes
    /examples
```

- The app should be loosely coupled so that new lessons, quizzes, modules, months, examples, and reference entries can be added by editing data files only.
- Use localStorage for user preferences and progress:
  - theme
  - selected mode
  - completed lessons
  - quiz scores
  - XP
  - level
  - badges
  - revision completion

---

## Required Documentation

Create a `/docs` directory in the root with these files:

```txt
/docs/ARCHITECTURE.md
/docs/CODEBASE.md
/docs/FEATURES.md
```

### ARCHITECTURE.md

Explain:

- overall app architecture
- routing/navigation structure
- content-data structure
- how lessons/quizzes/references are loaded
- GitHub Pages deployment approach
- progress and localStorage model
- theme system
- animation system

### CODEBASE.md

Explain:

- folder structure
- important files and components
- how to add new lessons
- how to add quizzes
- how to add sources
- how to update the topic from XYZ to another subject
- coding conventions

### FEATURES.md

Document:

- all implemented features
- story mode
- game mode
- XP and level system
- quizzes
- progress tracking
- references section
- revision section
- themes
- animations
- charts/visuals
- future improvement ideas

---

## Learning Content Requirements

Research trusted online sources for Docker and Kubernetes.

Use reliable sources such as:

- official documentation
- university resources
- government or standards bodies if applicable
- respected educational websites
- established technical blogs or textbooks
- peer-reviewed or expert-written material where relevant

Create a `sources.json` or equivalent data file containing all source links used.

Every major lesson or reference item should include source attribution.

The learning content should be modularized by a logical structure appropriate for the topic, such as:

- months
- modules
- chapters
- lessons
- difficulty levels
- practical tracks
- theory vs practice

For example:

```txt
Month 1: Foundations
Month 2: Core Concepts
Month 3: Applied Practice
Month 4: Advanced Topics
```

Each lesson should support:

- title
- slug/id
- month/module
- estimated reading time
- difficulty
- learning objectives
- main explanation
- key points
- examples
- diagrams or visual ideas
- quiz references
- source links
- revision summary

Add practical examples wherever applicable.

---

## Website Sections

The website must include the following major sections:

### 1. Home / Dashboard

Show:

- topic name
- learning progress
- current mode: Story Mode or Game Mode
- completed lessons
- XP and level, only in Game Mode
- recommended next lesson
- quick links to lessons, references, quizzes, and revision

### 2. Learning Path

Display modules/months/lessons as a structured path.

Use visual cards, progress bars, icons, and status labels:

- Not Started
- In Progress
- Completed

### 3. Lesson Page

Each lesson should include:

- lesson title
- reading time
- difficulty
- objectives
- rich explanation
- examples
- visual cards
- diagrams/charts where applicable
- "Mark as Read" button
- related references
- linked quiz
- compact summary

In Game Mode:

- award XP for reading/completing a lesson
- show completion animation
- update level/progress

In Story Mode:

- no XP
- no levels
- focus purely on clean reading and understanding

### 4. Quiz Section

Each module/lesson should have quizzes.

Support:

- multiple-choice questions
- true/false questions
- explanation after answering
- score calculation
- retry option
- quiz completion state

In Game Mode:

- award XP based on score
- unlock badges or levels
- show animated feedback

In Story Mode:

- show quiz as optional self-check
- no XP or level changes

### 5. Game Mode

Game Mode should include:

- XP system
- levels
- badges
- progress bars
- quiz rewards
- lesson completion rewards
- streak-like visual feedback if possible
- achievement cards

Example level system:

```txt
Level 1: Beginner
Level 2: Explorer
Level 3: Practitioner
Level 4: Specialist
Level 5: Master
```

### 6. Story Mode

Story Mode should be a calmer learning mode.

It should:

- hide XP and levels
- remove gamified pressure
- focus on clean reading
- still allow progress tracking
- keep lessons, examples, references, and revision available

### 7. References Section

Create a dedicated references section containing all learning content in one place.

It should include:

- glossary
- formulas if applicable
- key definitions
- important concepts
- source links
- grouped references by module/month
- searchable or filterable reference cards if possible

### 8. Revision Section

Create a compact revision mode.

Include:

- cheat sheet
- important points
- quick summaries
- formulas/rules/patterns if applicable
- flashcard-style cards if useful
- "show answer" interactions
- filters by module/difficulty
- compact view for fast review

Create the cheat sheet from the most important points across all lessons.

---

## Visual and Interaction Requirements

Use animations and visuals to make the website fun and memorable.

Include:

- GSAP or similar animation library
- animated page transitions
- animated progress bars
- card hover effects
- quiz feedback animations
- unlock/level-up animation
- diagrams
- charts
- visual concept maps where useful
- interactive examples where applicable

Use charts/graphs when the topic benefits from comparison, timelines, progressions, relationships, or statistics.

The UI should include:

- light/dark theme toggle
- Story Mode/Game Mode switch
- responsive layout
- mobile-friendly navigation
- accessible colors
- keyboard-friendly controls
- clear typography
- polished empty states

---

## Theme Requirements

Add both:

- Light theme
- Dark theme

Theme should persist in localStorage.

Use CSS variables for themes.

The design should feel modern, clean, premium, and educational.

---

## Data Structure Example

Create content in a way similar to this:

```js
export const lessons = [
  {
    id: "foundations-intro",
    title: "Introduction to XYZ",
    module: "Month 1",
    difficulty: "Beginner",
    readingTime: "8 min",
    objectives: [
      "Understand what XYZ is",
      "Learn why XYZ matters",
      "Identify core terminology"
    ],
    sections: [
      {
        heading: "What is XYZ?",
        body: "...",
        visual: {
          type: "diagram",
          description: "Concept diagram showing..."
        }
      }
    ],
    examples: [
      {
        title: "Practical Example",
        description: "...",
        code: "",
        explanation: "..."
      }
    ],
    keyPoints: [
      "...",
      "..."
    ],
    quizId: "quiz-foundations-intro",
    sources: [
      "official-docs",
      "trusted-source-1"
    ]
  }
];
```

---

## Acceptance Criteria

The final project should include:

- fully working static learning website
- GitHub Pages compatible build
- modular content data
- Story Mode and Game Mode
- XP, levels, badges, and progress tracking
- lessons with quizzes
- references section
- revision section with cheat sheet
- source links for researched content
- diagrams/charts/visual learning elements
- light/dark theme
- responsive design
- clean modern UI inspired by 21st.dev
- `/docs/ARCHITECTURE.md`
- `/docs/CODEBASE.md`
- `/docs/FEATURES.md`

---

## Important Implementation Notes

Do not hardcode learning content directly inside UI components.

Keep content, quiz data, reference data, source data, and revision data separate from rendering logic.

Use meaningful filenames, reusable components, and clean state management.

Before finishing, verify:

- the site runs locally
- the production build works
- GitHub Pages deployment instructions are included
- no broken links
- no missing source references
- mobile layout works
- light/dark theme persists
- progress persists after refresh
- Story Mode does not show XP or levels
- Game Mode correctly awards XP and updates progress

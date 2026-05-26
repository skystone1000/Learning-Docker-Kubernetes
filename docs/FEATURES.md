# Features

## Implemented

- Static GitHub Pages compatible app
- Hash-based navigation
- Dashboard with topic summary, progress, next lesson, and quick links
- Learning path grouped by four months
- Lesson pages with objectives, explanations, examples, diagrams, key points, quizzes, and sources
- Quiz section with multiple-choice and true/false questions
- Score calculation, retry, saved best score, and explanations
- Story Mode with progress tracking and no XP pressure
- Game Mode with XP, levels, badges, rewards, and celebration animation
- References section with glossary cards, source links, search, and module filters
- Revision section with cheat sheet, flashcards, filters, and completion tracking
- Light and dark themes persisted in localStorage
- Responsive layout for desktop and mobile
- Keyboard-friendly links, buttons, inputs, and selects
- Animated page entry, progress bars, toasts, and completion feedback
- Local content validation through `npm run build`

## Story Mode

Story Mode keeps the same lessons, quizzes, references, and revision tools while hiding XP and level pressure. Lesson completion and quiz scores still persist.

## Game Mode

Game Mode awards XP for lesson completion, quiz completion, and revision cards. Levels are Beginner, Explorer, Practitioner, Specialist, and Master. Badges unlock based on lesson and quiz milestones.

## Charts And Visuals

The dashboard uses progress bars and a cloud-native visual asset. Lessons use concept maps to reinforce relationships such as image to container, Deployment to ReplicaSet to Pods, and Service to ready Pods.

## Future Improvements

- Add import/export for local progress.
- Add keyboard shortcuts for revision flashcards.
- Add a printable revision sheet.
- Add more labs with downloadable starter files.
- Add a content editor mode for creating new topics.
- Add optional Mermaid diagrams generated from lesson data.

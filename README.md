# Samskrita Bharati Language Academy

A modern rebuild of the original **SB1.5** beginner language quiz. The academy still teaches Sanskrit, Spanish, and French in the Samskrita Bharati spirit, now as a routed, persistent, Duolingo-style course platform.

![Home page of Samskrita Bharati Language Academy](docs/screenshots/home.png)

## Features

- Course catalog for **Sanskrit**, **Spanish**, and **French**, with progress rings and a winding lesson path
- Lesson player with hearts, a progress bar, instant feedback, explanations, and a completion summary
- Exercise types: multiple choice, word-bank translation, match pairs, listen-and-choose, listen-and-type, type-the-answer, fill-in-the-blank, and optional speech
- Original Sanskrit introduction clips plus Web Speech pronunciation (`sa-IN` falling back to `hi-IN`, `es-ES`, `fr-FR`) with slow replay
- SM-2 spaced repetition Review, daily XP goal, streak calendar, streak freeze, achievements, and a local leaderboard
- Light/dark themes, sound toggle, keyboard-friendly controls, and an installable PWA shell
- Progress saved in versioned `localStorage`

## Screenshots

| Courses                                         | Lesson                                        | Team                                    |
| ----------------------------------------------- | --------------------------------------------- | --------------------------------------- |
| ![Course catalog](docs/screenshots/courses.png) | ![Lesson player](docs/screenshots/lesson.png) | ![Team page](docs/screenshots/team.png) |

## Tech stack

- Vite, React 18, TypeScript
- React Router
- Zustand with persistence
- Vitest and React Testing Library
- ESLint, Prettier, GitHub Actions

## Architecture

```
src/
  content/          Typed course data (units → lessons → exercises)
  store/            XP, hearts, streak, SRS, settings
  lib/              SM-2, answer checking, speech, sound
  components/       Layout, lesson player, mascot
  pages/            Home, courses, lesson, review, profile, team
```

Routes: `/`, `/courses`, `/courses/:courseId`, `/courses/:courseId/lesson/:lessonId`, `/review`, `/profile`, `/team`.

## Setup

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Authoring content

Add a lesson in `src/content/sa.ts`, `es.ts`, or `fr.ts` with the helpers in `src/content/helpers.ts`. Each exercise needs an `id`, `itemIds` for spaced repetition, and an `explanation`. Keep at least four exercise types in every course.

## Team

- Alen Aiju George
- Sukhmanpreet Singh Aulakh
- Neil Patrick Saldanha

© 2024 Samskrita Bharati

## License

MIT. See [LICENSE](LICENSE).

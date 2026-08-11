# UNO

A playable **UNO** card game you can run in the browser. Single-player against
three AI opponents, built with React, TypeScript and Vite.

<p align="center">
  <img src="public/uno.svg" width="72" alt="UNO logo" />
</p>

## Features

- Full 108-card UNO deck with number, Skip, Reverse, Draw Two, Wild and Wild
  Draw Four cards.
- Play against three computer opponents that take their turns automatically.
- Color picker for Wild cards, an active-color indicator and a live event log.
- Deterministic, unit-tested game engine (`src/game`).

## Getting started

Requires Node.js 20+ (developed on Node 22).

```bash
npm install     # install dependencies
npm run dev     # start the dev server at http://localhost:5173
```

Open http://localhost:5173 and play a card that matches the color or value of
the discard pile. Wild cards let you choose the next color.

## Scripts

| Command             | What it does                                      |
| ------------------- | ------------------------------------------------- |
| `npm run dev`       | Start the Vite dev server (host `0.0.0.0:5173`).  |
| `npm run build`     | Type-check and build the production bundle.        |
| `npm run preview`   | Preview the production build.                      |
| `npm run lint`      | Lint the project with ESLint.                      |
| `npm run typecheck` | Type-check without emitting output.                |
| `npm test`          | Run the game-engine unit tests with Vitest.        |

## Project layout

```
src/
  game/        # Pure, framework-agnostic UNO engine + tests
  hooks/       # useUnoGame – React state + AI turn driver
  components/  # UnoCard and other presentational pieces
  App.tsx      # Game table UI
```

## Cloud Agent environment

`.cursor/environment.json` configures the Cursor Cloud Agent environment:
`npm ci` installs dependencies and a `dev` terminal serves the app on port 5173.

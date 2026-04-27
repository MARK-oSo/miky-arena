# miky-arena

A turn-based strategy arena game where two AI strategies battle it out on a grid board. Units move, attack, and execute strategy-driven decisions each turn until one side is eliminated.

The game engine is written in pure TypeScript with no side effects, making it fully testable. The UI is built with React and renders the board state after each resolved turn. Two built-in strategies — Aggressive and Defensive — are selectable before each match.

**Live:** https://mark-oso.github.io/miky-arena/

## Stack

- [Vite](https://vite.dev/) — build tool and dev server
- [React 19](https://react.dev/) — UI
- [TypeScript](https://www.typescriptlang.org/) — type safety throughout
- [Vitest](https://vitest.dev/) — unit testing

## Local development

```bash
npm install
npm run dev
```

## Tests

```bash
npm test
```

## Build

```bash
npm run build
```

Output goes to `dist/`. The `base` is set to `/miky-arena/` for GitHub Pages hosting.

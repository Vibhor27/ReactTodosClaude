# ReactTodosClaude

[![CI](https://github.com/Vibhor27/ReactTodosClaude/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Vibhor27/ReactTodosClaude/actions/workflows/ci.yml)

A simple todo browser app built using React , RTL , Typescript by Claude

A todo app built with React and TypeScript. Todos are saved in your browser's local storage, so they stay on one browser and don't sync between devices.

## Features

- Add, edit, complete and delete todos
- Filter by all, active or completed
- Clear completed todos
- Confetti and a chime when you complete a todo, with a button to turn the sound off (no confetti if your system asks for reduced motion)
- Changes show up in other open tabs of the same browser

## Run it

Needs Node.js 22 or later.

```sh
npm install
npm run dev
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run the tests (Jest and React Testing Library) |
| `npm run test:coverage` | Run the tests and print the current coverage figures |
| `npm run lint` | Check the code with Oxlint |
| `npm run typecheck` | Check types |
| `npm run build` | Check types and build to `dist/` |

GitHub Actions runs the linter, type check, build and tests on every push and pull request.

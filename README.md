# ReactTodosClaude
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
| `npm run typecheck` | Check types |
| `npm run build` | Check types and build to `dist/` |

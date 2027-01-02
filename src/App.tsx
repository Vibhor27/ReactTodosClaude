import { useCallback, useRef, useState } from 'react';
import { Burst } from './components/Burst';
import { TodoForm } from './components/TodoForm';
import { TodoItem } from './components/TodoItem';
import { loadSoundOn, playChime, saveSoundOn } from './sound';
import type { Filter, Todo } from './types';
import { useTodos } from './useTodos';

const FILTERS: { value: Filter; label: string; empty: string }[] = [
  { value: 'all', label: 'All', empty: 'Nothing here yet. Add your first todo above.' },
  { value: 'active', label: 'Active', empty: 'Nothing left to do.' },
  { value: 'completed', label: 'Completed', empty: 'Nothing completed yet.' },
];

export function App() {
  const { todos, saveFailed, addTodo, toggleTodo, renameTodo, deleteTodo, clearCompleted } =
    useTodos();
  const [filter, setFilter] = useState<Filter>('all');
  const [soundOn, setSoundOn] = useState(loadSoundOn);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const nextBurstId = useRef(0);

  function handleToggle(todo: Todo, checkbox: HTMLElement) {
    toggleTodo(todo.id);
    if (todo.completed) return;
    if (soundOn) playChime();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Drawn by the app, not the item: under "Active" the item disappears at once.
    const { left, top, width, height } = checkbox.getBoundingClientRect();
    const burst = { id: nextBurstId.current++, x: left + width / 2, y: top + height / 2 };
    setBursts((current) => [...current, burst]);
  }

  const removeBurst = useCallback((id: number) => {
    setBursts((current) => current.filter((burst) => burst.id !== id));
  }, []);

  function handleSoundToggle() {
    saveSoundOn(!soundOn);
    setSoundOn(!soundOn);
  }

  const visible = todos.filter(
    (todo) => filter === 'all' || todo.completed === (filter === 'completed'),
  );
  const activeCount = todos.filter((todo) => !todo.completed).length;

  return (
    <main>
      <header>
        <h1>Todos</h1>
        <button type="button" className="quiet" onClick={handleSoundToggle}>
          {soundOn ? 'Turn sound off' : 'Turn sound on'}
        </button>
      </header>
      <TodoForm onAdd={addTodo} />

      {saveFailed && (
        <p role="alert">
          Your browser blocked saving, so these todos will be lost when you close this page.
        </p>
      )}

      <div className="filters" role="group" aria-label="Filter todos">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <ul>
          {visible.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={(checkbox) => handleToggle(todo, checkbox)}
              onRename={renameTodo}
              onDelete={deleteTodo}
            />
          ))}
        </ul>
      ) : (
        <p className="empty">{FILTERS.find(({ value }) => value === filter)!.empty}</p>
      )}

      <footer>
        <span role="status">
          {activeCount} {activeCount === 1 ? 'todo' : 'todos'} left
        </span>
        {activeCount < todos.length && (
          <button type="button" className="quiet" onClick={clearCompleted}>
            Clear completed
          </button>
        )}
      </footer>

      {bursts.map(({ id, x, y }) => (
        <Burst key={id} id={id} x={x} y={y} onDone={removeBurst} />
      ))}
    </main>
  );
}

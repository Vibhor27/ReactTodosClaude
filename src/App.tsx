import { useState } from 'react';
import { TodoForm } from './components/TodoForm';
import { TodoItem } from './components/TodoItem';
import type { Filter } from './types';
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

  const visible = todos.filter(
    (todo) => filter === 'all' || todo.completed === (filter === 'completed'),
  );
  const activeCount = todos.filter((todo) => !todo.completed).length;

  return (
    <main>
      <h1>Todos</h1>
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
              onToggle={toggleTodo}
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
    </main>
  );
}

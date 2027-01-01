import { useState, type FormEvent } from 'react';

export function TodoForm({ onAdd }: { onAdd: (title: string) => void }) {
  const [title, setTitle] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd(title);
    setTitle('');
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        aria-label="New todo"
        placeholder="What needs doing?"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        autoFocus
      />
      <button type="submit" disabled={!title.trim()}>
        Add
      </button>
    </form>
  );
}

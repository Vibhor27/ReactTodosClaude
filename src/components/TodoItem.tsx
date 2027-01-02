import { useRef, useState, type FormEvent } from 'react';
import type { Todo } from '../types';

interface Props {
  todo: Todo;
  /** `checkbox` is the element that was ticked, so effects can start from it. */
  onToggle: (checkbox: HTMLElement) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

export function TodoItem({ todo, onToggle, onRename, onDelete }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const editButton = useRef<HTMLButtonElement>(null);

  function stopEditing() {
    setDraft(null);
    // The edit button is back after this render; return keyboard focus to it.
    setTimeout(() => editButton.current?.focus());
  }

  function handleSave(event: FormEvent) {
    event.preventDefault();
    if (!draft?.trim()) return;
    onRename(todo.id, draft);
    stopEditing();
  }

  if (draft !== null) {
    return (
      <li className="todo-item">
        <form className="edit-form" onSubmit={handleSave}>
          <input
            aria-label={`Edit ${todo.title}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => event.key === 'Escape' && stopEditing()}
            autoFocus
          />
          <button type="submit" disabled={!draft.trim()}>
            Save
          </button>
          <button type="button" className="quiet" onClick={stopEditing}>
            Cancel
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className="todo-item">
      <label className={todo.completed ? 'done' : undefined}>
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={(event) => onToggle(event.currentTarget)}
        />
        <span>{todo.title}</span>
      </label>
      <button
        ref={editButton}
        type="button"
        className="quiet"
        aria-label={`Edit ${todo.title}`}
        onClick={() => setDraft(todo.title)}
      >
        Edit
      </button>
      <button
        type="button"
        className="quiet"
        aria-label={`Delete ${todo.title}`}
        onClick={() => onDelete(todo.id)}
      >
        Delete
      </button>
    </li>
  );
}

import { useEffect, useReducer, useState } from 'react';
import { loadTodos, saveTodos, STORAGE_KEY } from './storage';
import { todosReducer } from './todosReducer';

// crypto.randomUUID only exists on https and localhost, so it can't be relied on.
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export function useTodos() {
  const [todos, dispatch] = useReducer(todosReducer, undefined, loadTodos);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    // Whether the write worked is only known after trying it.
    // oxlint-disable-next-line react/set-state-in-effect
    setSaveFailed(!saveTodos(todos));
  }, [todos]);

  // Another tab changed the list. Pick it up so this tab doesn't overwrite it.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        dispatch({ type: 'replace', todos: loadTodos() });
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return {
    todos,
    saveFailed,
    addTodo: (title: string) => dispatch({ type: 'add', id: newId(), title }),
    toggleTodo: (id: string) => dispatch({ type: 'toggle', id }),
    renameTodo: (id: string, title: string) => dispatch({ type: 'rename', id, title }),
    deleteTodo: (id: string) => dispatch({ type: 'delete', id }),
    clearCompleted: () => dispatch({ type: 'clearCompleted' }),
  };
}

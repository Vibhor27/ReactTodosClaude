import type { Todo } from './types';

export type TodoAction =
  | { type: 'add'; id: string; title: string }
  | { type: 'toggle'; id: string }
  | { type: 'rename'; id: string; title: string }
  | { type: 'delete'; id: string }
  | { type: 'clearCompleted' }
  | { type: 'replace'; todos: Todo[] };

export function todosReducer(todos: Todo[], action: TodoAction): Todo[] {
  switch (action.type) {
    case 'add': {
      const title = action.title.trim();
      return title ? [...todos, { id: action.id, title, completed: false }] : todos;
    }
    case 'toggle':
      return todos.map((todo) =>
        todo.id === action.id ? { ...todo, completed: !todo.completed } : todo,
      );
    case 'rename': {
      const title = action.title.trim();
      if (!title) return todos;
      return todos.map((todo) => (todo.id === action.id ? { ...todo, title } : todo));
    }
    case 'delete':
      return todos.filter((todo) => todo.id !== action.id);
    case 'clearCompleted':
      return todos.filter((todo) => !todo.completed);
    case 'replace':
      return action.todos;
  }
}

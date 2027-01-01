import { todosReducer } from './todosReducer';
import type { Todo } from './types';

const milk: Todo = { id: '1', title: 'Buy milk', completed: false };
const rent: Todo = { id: '2', title: 'Pay rent', completed: true };

describe('todosReducer', () => {
  it('adds a trimmed, active todo to the end', () => {
    expect(todosReducer([milk], { type: 'add', id: '3', title: '  Call mum ' })).toEqual([
      milk,
      { id: '3', title: 'Call mum', completed: false },
    ]);
  });

  it('ignores blank titles when adding or renaming', () => {
    const todos = [milk];
    expect(todosReducer(todos, { type: 'add', id: '3', title: '   ' })).toBe(todos);
    expect(todosReducer(todos, { type: 'rename', id: '1', title: '   ' })).toBe(todos);
  });

  it('toggles only the matching todo, both ways', () => {
    const once = todosReducer([milk, rent], { type: 'toggle', id: '1' });
    expect(once).toEqual([{ ...milk, completed: true }, rent]);
    expect(todosReducer(once, { type: 'toggle', id: '1' })).toEqual([milk, rent]);
  });

  it('renames only the matching todo', () => {
    expect(todosReducer([milk, rent], { type: 'rename', id: '2', title: ' Pay bills ' })).toEqual([
      milk,
      { ...rent, title: 'Pay bills' },
    ]);
  });

  it('deletes only the matching todo', () => {
    expect(todosReducer([milk, rent], { type: 'delete', id: '1' })).toEqual([rent]);
  });

  it('clears completed todos', () => {
    expect(todosReducer([milk, rent], { type: 'clearCompleted' })).toEqual([milk]);
  });
});

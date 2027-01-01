import { loadTodos, saveTodos, STORAGE_KEY } from './storage';

const todo = { id: '1', title: 'Buy milk', completed: false };

afterEach(() => jest.restoreAllMocks());

describe('storage', () => {
  it('returns an empty list when nothing is saved', () => {
    expect(loadTodos()).toEqual([]);
  });

  it('reads back what it saved', () => {
    expect(saveTodos([todo])).toBe(true);
    expect(loadTodos()).toEqual([todo]);
  });

  it.each(['not json', '{"a":1}', 'null'])('survives corrupt data: %s', (raw) => {
    localStorage.setItem(STORAGE_KEY, raw);
    expect(loadTodos()).toEqual([]);
  });

  it('drops malformed entries and keeps valid ones', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([null, { id: 2 }, todo]));
    expect(loadTodos()).toEqual([todo]);
  });

  it('reports a refused write', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(saveTodos([todo])).toBe(false);
  });
});

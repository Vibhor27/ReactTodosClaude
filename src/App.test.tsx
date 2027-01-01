import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { STORAGE_KEY } from './storage';

const milk = { id: '1', title: 'Buy milk', completed: false };
const rent = { id: '2', title: 'Pay rent', completed: true };

function setup(saved: unknown[] = []) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  return { user: userEvent.setup(), ...render(<App />) };
}

const button = (name: string) => screen.getByRole('button', { name });
const checkbox = (name: string) => screen.getByRole('checkbox', { name });
const titles = () =>
  screen.queryAllByRole('listitem').map((item) => item.querySelector('label')?.textContent);

afterEach(() => jest.restoreAllMocks());

describe('adding', () => {
  it('shows an empty message first', () => {
    setup();
    expect(screen.getByText(/add your first todo/i)).toBeInTheDocument();
  });

  it('adds with the button and with Enter, then clears the input', async () => {
    const { user } = setup();
    const input = screen.getByRole('textbox', { name: 'New todo' });
    await user.type(input, 'Buy milk');
    await user.click(button('Add'));
    await user.type(input, 'Pay rent{Enter}');
    expect(titles()).toEqual(['Buy milk', 'Pay rent']);
    expect(input).toHaveValue('');
    expect(screen.getByRole('status')).toHaveTextContent('2 todos left');
  });

  it('does not add a blank todo', async () => {
    const { user } = setup();
    await user.type(screen.getByRole('textbox', { name: 'New todo' }), '   {Enter}');
    expect(button('Add')).toBeDisabled();
    expect(titles()).toEqual([]);
  });
});

describe('completing and deleting', () => {
  it('toggles a todo and updates the count', async () => {
    const { user } = setup([milk]);
    expect(screen.getByRole('status')).toHaveTextContent('1 todo left');
    await user.click(checkbox('Buy milk'));
    expect(checkbox('Buy milk')).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('0 todos left');
  });

  it('deletes only the chosen todo', async () => {
    const { user } = setup([milk, rent]);
    await user.click(button('Delete Buy milk'));
    expect(titles()).toEqual(['Pay rent']);
  });

  it('clears completed todos, and hides the button when there are none', async () => {
    const { user } = setup([milk, rent]);
    await user.click(button('Clear completed'));
    expect(titles()).toEqual(['Buy milk']);
    expect(screen.queryByRole('button', { name: 'Clear completed' })).not.toBeInTheDocument();
  });
});

describe('editing', () => {
  async function startEdit() {
    const { user } = setup([milk]);
    await user.click(button('Edit Buy milk'));
    const input = screen.getByRole('textbox', { name: 'Edit Buy milk' });
    await user.clear(input);
    return { user, input };
  }

  it('saves a new title and returns focus to the edit button', async () => {
    const { user, input } = await startEdit();
    await user.type(input, 'Buy oat milk{Enter}');
    expect(titles()).toEqual(['Buy oat milk']);
    await waitFor(() => expect(button('Edit Buy oat milk')).toHaveFocus());
  });

  it('keeps the old title on Escape and on Cancel', async () => {
    const { user, input } = await startEdit();
    await user.type(input, 'Nope{Escape}');
    expect(titles()).toEqual(['Buy milk']);
    await user.click(button('Edit Buy milk'));
    await user.type(screen.getByRole('textbox', { name: 'Edit Buy milk' }), ' nope');
    await user.click(button('Cancel'));
    expect(titles()).toEqual(['Buy milk']);
  });

  it('will not save a blank title', async () => {
    const { user, input } = await startEdit();
    await user.type(input, '  {Enter}');
    expect(button('Save')).toBeDisabled();
    expect(input).toBeInTheDocument();
  });
});

describe('filtering', () => {
  it('shows all, active or completed todos', async () => {
    const { user } = setup([milk, rent]);
    expect(button('All')).toHaveAttribute('aria-pressed', 'true');
    await user.click(button('Active'));
    expect(titles()).toEqual(['Buy milk']);
    await user.click(button('Completed'));
    expect(titles()).toEqual(['Pay rent']);
    expect(button('Completed')).toHaveAttribute('aria-pressed', 'true');
    await user.click(button('All'));
    expect(titles()).toEqual(['Buy milk', 'Pay rent']);
  });
});

describe('saving in the browser', () => {
  it('keeps todos after a reload', async () => {
    const { user, unmount } = setup();
    await user.type(screen.getByRole('textbox', { name: 'New todo' }), 'Buy milk{Enter}');
    await user.click(checkbox('Buy milk'));
    unmount();
    render(<App />);
    expect(checkbox('Buy milk')).toBeChecked();
  });

  it('picks up changes made in another tab', () => {
    setup([milk]);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([milk, rent]));
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
    });
    expect(titles()).toEqual(['Buy milk', 'Pay rent']);
  });

  it('warns when the browser refuses to save', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(<App />);
    expect(screen.getByRole('alert')).toHaveTextContent(/blocked saving/i);
  });
});

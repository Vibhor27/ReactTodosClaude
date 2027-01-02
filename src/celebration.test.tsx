import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { playChime, SOUND_KEY } from './sound';
import { STORAGE_KEY } from './storage';

jest.mock('./sound', () => ({ ...jest.requireActual('./sound'), playChime: jest.fn() }));

const milk = { id: '1', title: 'Buy milk', completed: false };
const rent = { id: '2', title: 'Pay rent', completed: true };

function setup() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([milk, rent]));
  return { user: userEvent.setup(), ...render(<App />) };
}

beforeEach(() => jest.mocked(playChime).mockClear());
afterEach(() => jest.restoreAllMocks());

describe('completing a todo', () => {
  it('plays the chime and a burst that then goes away', async () => {
    const { user } = setup();
    expect(screen.queryByTestId('burst')).not.toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Buy milk' }));
    expect(playChime).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('burst')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByTestId('burst')).not.toBeInTheDocument(), {
      timeout: 2000,
    });
  });

  it('stays quiet when a todo is unticked', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('checkbox', { name: 'Pay rent' }));
    expect(playChime).not.toHaveBeenCalled();
    expect(screen.queryByTestId('burst')).not.toBeInTheDocument();
  });

  it('still shows the burst under Active, where the todo leaves the list', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Active' }));
    await user.click(screen.getByRole('checkbox', { name: 'Buy milk' }));
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.getByTestId('burst')).toBeInTheDocument();
  });

  it('skips the burst but keeps the chime when the system asks for reduced motion', async () => {
    jest
      .spyOn(window, 'matchMedia')
      .mockImplementation(
        (query) =>
          ({ matches: query === '(prefers-reduced-motion: reduce)', media: query }) as MediaQueryList,
      );
    const { user } = setup();
    await user.click(screen.getByRole('checkbox', { name: 'Buy milk' }));
    expect(screen.getByRole('checkbox', { name: 'Buy milk' })).toBeChecked();
    expect(screen.queryByTestId('burst')).not.toBeInTheDocument();
    expect(playChime).toHaveBeenCalledTimes(1);
  });
});

describe('sound button', () => {
  it('mutes the chime but keeps the burst, and remembers the choice', async () => {
    const { user, unmount } = setup();
    await user.click(screen.getByRole('button', { name: 'Turn sound off' }));
    await user.click(screen.getByRole('checkbox', { name: 'Buy milk' }));
    expect(playChime).not.toHaveBeenCalled();
    expect(screen.getByTestId('burst')).toBeInTheDocument();
    expect(localStorage.getItem(SOUND_KEY)).toBe('off');
    unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: 'Turn sound on' })).toBeInTheDocument();
  });
});

it('does not throw when the browser has no Web Audio', () => {
  const { playChime: realPlayChime } = jest.requireActual<typeof import('./sound')>('./sound');
  expect(() => realPlayChime()).not.toThrow();
});

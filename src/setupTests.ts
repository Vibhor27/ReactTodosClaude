import '@testing-library/jest-dom';

// jsdom has no matchMedia. By default no media query matches.
window.matchMedia = (query) => ({ matches: false, media: query }) as MediaQueryList;

beforeEach(() => localStorage.clear());

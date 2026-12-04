import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { FavoritesProvider } from '../context/FavoritesContext';

// Helpers of the page characterization tests (Explorer, TopTargets, ModelRegistry, PlanetDetail, Home, Analytics).
// The tests pin what a visitor sees, through roles and text only, so that they hold while the pages are split into
// smaller components. The real hooks and the real favourites context run; only the API module is replaced.

export const renderPage = (page, { path = '/', route = path } = {}) => {
  localStorage.clear();
  return render(
    <FavoritesProvider>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path={path} element={page} />
        </Routes>
      </MemoryRouter>
    </FavoritesProvider>
  );
};

/** A promise that never settles: the page stays in its loading state. */
export const pending = () => new Promise(() => {});

/** Names of the planet links in document order (the page's own links: "Details", "VS" and so on are not planets). */
export const planetLinkNames = (screen, pattern = /^SYN-\d+ b$/) =>
  screen.queryAllByRole('link', { name: pattern }).map((link) => link.textContent);

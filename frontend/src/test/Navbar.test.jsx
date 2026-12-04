import React from 'react';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Navbar from '../components/Navbar';
import { renderPage } from './pageTestKit';

// Characterization of the Navbar. The quick search modal is replaced: it has its own tests.

const { healthApi } = vi.hoisted(() => ({ healthApi: { check: vi.fn() } }));
vi.mock('../services/api', () => ({ healthApi }));
vi.mock('../components/QuickSearchModal', () => ({ default: () => null }));

beforeEach(() => {
  healthApi.check.mockReset();
  healthApi.check.mockResolvedValue({ status: 'ok', artifact_version: 'syn-v2' });
});

describe('Navbar: the API status below the desktop width', () => {
  // The desktop chip is hidden below the xl breakpoint, so the mobile drawer must show the status too.
  const openDrawer = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    return within(screen.getByRole('link', { name: /^★ Watchlist \(0\)/ }).parentElement);
  };

  it('shows "API online" in the mobile drawer when the API answers', async () => {
    renderPage(<Navbar />);
    const drawer = openDrawer();
    await waitFor(() => expect(drawer.getByText('API online')).toBeInTheDocument());
  });

  it('shows "API unknown" in the mobile drawer when the API does not answer', async () => {
    healthApi.check.mockRejectedValue(new Error('network down'));
    renderPage(<Navbar />);
    const drawer = openDrawer();
    await waitFor(() => expect(healthApi.check).toHaveBeenCalled());
    expect(drawer.getByText('API unknown')).toBeInTheDocument();
  });
});

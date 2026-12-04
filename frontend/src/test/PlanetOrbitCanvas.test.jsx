import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PlanetOrbitCanvas from '../components/PlanetOrbitCanvas';

// The orbit illustration. No pixels are asserted: only what the page shows around the canvas, and how the animation
// starts and stops. All data is SYNTHETIC.

const { planetsApi } = vi.hoisted(() => ({ planetsApi: { getByName: vi.fn() } }));
vi.mock('../services/api', () => ({ planetsApi }));

// SYNTHETIC TEST DATA: not the measurements of any planet.
const ARCHIVE = {
  planet_radius: 1.5,
  equilibrium_temperature: 300,
  orbital_period: 12.3,
  stellar_radius: 0.5,
};

// A context that accepts every drawing call and draws nothing.
const stubContext = () =>
  new Proxy(
    {},
    {
      get: (target, name) => (name === 'canvas' ? undefined : () => ({ addColorStop: () => {} })),
      set: () => true,
    }
  );

beforeEach(() => {
  planetsApi.getByName.mockReset();
  planetsApi.getByName.mockResolvedValue(ARCHIVE);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('PlanetOrbitCanvas: where the canvas cannot be drawn (jsdom has no 2D context)', () => {
  it('mounts without throwing and says the orbit view is unavailable', () => {
    render(<PlanetOrbitCanvas />);
    expect(
      screen.getByText('Orbit view unavailable: this browser cannot draw the planet canvas.')
    ).toBeInTheDocument();
  });

  it('still shows the archive values of the chosen planet', async () => {
    render(<PlanetOrbitCanvas />);
    expect(await screen.findByText('1.50 R⊕')).toBeInTheDocument();
    expect(screen.getByText('300 K')).toBeInTheDocument();
    expect(screen.getByText('12.3 days')).toBeInTheDocument();
    expect(planetsApi.getByName).toHaveBeenCalledWith('TRAPPIST-1 e');
  });

  it('still lets another target be chosen', async () => {
    render(<PlanetOrbitCanvas />);
    fireEvent.click(screen.getByRole('button', { name: 'TOI-700 d' }));
    await waitFor(() => expect(planetsApi.getByName).toHaveBeenCalledWith('TOI-700 d'));
    expect(screen.getAllByText('TOI-700 d').length).toBeGreaterThan(1); // the button and the badge
  });

  it('does not start an animation loop that would draw into a missing context', () => {
    const request = vi.spyOn(window, 'requestAnimationFrame');
    render(<PlanetOrbitCanvas />);
    expect(screen.getByText(/Orbit view unavailable/)).toBeInTheDocument();
    expect(request).not.toHaveBeenCalled();
  });

  it('invites a drag only when there is a canvas to drag', () => {
    const first = render(<PlanetOrbitCanvas />);
    expect(screen.queryByText(/Drag to rotate/)).toBeNull();
    first.unmount();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(stubContext());
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(7);
    render(<PlanetOrbitCanvas />);
    expect(screen.getByText(/Drag to rotate/)).toBeInTheDocument();
  });
});

describe('PlanetOrbitCanvas: with a canvas, the animation', () => {
  const withContext = () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(stubContext());
    const request = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(7);
    const cancel = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    return { request, cancel };
  };

  it('starts, shows no fallback, and invites a drag', () => {
    const { request } = withContext();
    render(<PlanetOrbitCanvas />);
    expect(request).toHaveBeenCalled();
    expect(screen.queryByText(/Orbit view unavailable/)).toBeNull();
    expect(screen.getByText(/Drag to rotate/)).toBeInTheDocument();
  });

  it('cancels its animation frame when it unmounts', () => {
    const { cancel } = withContext();
    const { unmount } = render(<PlanetOrbitCanvas />);
    cancel.mockClear();
    unmount();
    expect(cancel).toHaveBeenCalledWith(7);
  });

  it('leaves no listener behind on the window or the canvas', () => {
    withContext();
    const added = [];
    const removed = [];
    [window, HTMLCanvasElement.prototype].forEach((target) => {
      const add = target.addEventListener.bind(target);
      vi.spyOn(target, 'addEventListener').mockImplementation((type, listener, options) => {
        added.push([type, listener]);
        return add(type, listener, options);
      });
      const remove = target.removeEventListener.bind(target);
      vi.spyOn(target, 'removeEventListener').mockImplementation((type, listener, options) => {
        removed.push([type, listener]);
        return remove(type, listener, options);
      });
    });
    const { unmount } = render(<PlanetOrbitCanvas />);
    unmount();
    added.forEach(([type, listener]) =>
      expect(
        removed.some(([t, l]) => t === type && l === listener),
        type
      ).toBe(true)
    );
  });
});

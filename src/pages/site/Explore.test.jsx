import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Explore from './Explore';

jest.mock('../../hooks/useApi.js', () => ({
  useApi: (path) => {
    if (path === '/meta') return { data: { cities: ['Ahmedabad'] }, error: null, loading: false, reload: jest.fn() };
    if (path === '/activities') {
      return {
        data: [{ id: 'badminton', slug: 'badminton', name: 'Badminton', icon: 'badminton', color: '#12684f', venueCount: 2, fromPrice: 400 }],
        error: null,
        loading: false,
        reload: jest.fn(),
      };
    }
    return { data: [], error: null, loading: false, reload: jest.fn() };
  },
}));

jest.mock('../../hooks/usePageTitle.js', () => ({ usePageTitle: jest.fn() }));

test('play view offers game selection and remembers a preferred activity', () => {
  localStorage.clear();
  render(
    <MemoryRouter initialEntries={['/play']}>
      <Explore mode="play" />
    </MemoryRouter>
  );

  expect(screen.getByRole('heading', { name: 'What do you feel like playing?' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /find a venue/i })).toHaveAttribute('href', '/venues');

  fireEvent.click(screen.getByRole('button', { name: /badminton/i }));

  expect(localStorage.getItem('gamio:preferredActivity')).toBe('badminton');
});

test('venues view presents a separate venue-first journey', () => {
  render(
    <MemoryRouter initialEntries={['/venues']}>
      <Explore mode="venues" />
    </MemoryRouter>
  );

  expect(screen.getByRole('heading', { name: 'All venues' })).toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Filter venues by game' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'What do you feel like playing?' })).not.toBeInTheDocument();
});

test('play view restores a saved game and city preference', async () => {
  localStorage.setItem('gamio:preferredActivity', 'badminton');
  localStorage.setItem('gamio:preferredCity', 'Ahmedabad');

  render(
    <MemoryRouter initialEntries={['/play']}>
      <Explore mode="play" />
    </MemoryRouter>
  );

  await waitFor(() => {
    expect(screen.getByRole('button', { name: /badminton/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Ahmedabad' })).toHaveAttribute('aria-pressed', 'true');
  });
});

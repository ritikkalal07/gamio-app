import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    create: () => ({
      interceptors: { request: { use: jest.fn() }, response: { use: jest.fn() } },
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    }),
  },
}));

jest.mock('./hooks/useApi', () => ({
  useApi: () => ({ data: null, error: null, loading: false, reload: jest.fn() }),
}));

test('renders the home page when venue data has not loaded yet', () => {
  render(
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
  expect(screen.getByRole('heading', { name: /rack\.\s*rally\.\s*repeat\./i })).toBeInTheDocument();
});

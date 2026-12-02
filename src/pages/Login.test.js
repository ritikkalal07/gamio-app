import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import API from '../api/axios';
import ProtectedRoute from '../components/ProtectedRoute';
import Login from './Login';

jest.mock('../api/axios', () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));

function renderAdminRoute() {
  return render(
    <MemoryRouter initialEntries={['/admin/bulkupload']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<ProtectedRoute />}>
          <Route path="bulkupload" element={<p>Bulk upload console</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  jest.clearAllMocks();
});

test('explains when a regular account cannot access the admin route', async () => {
  API.post.mockResolvedValue({
    data: {
      token: 'test-token',
      user: { name: 'Player', email: 'player@example.com', user_type: 'user' },
    },
  });
  renderAdminRoute();

  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'player@example.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-password' } });
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

  expect(await screen.findByText(/this account does not have admin access/i)).toBeInTheDocument();
  expect(screen.queryByText('Bulk upload console')).not.toBeInTheDocument();
  expect(localStorage.getItem('token')).toBeNull();
});

test('returns an admin to the requested console page after sign-in', async () => {
  API.post.mockResolvedValue({
    data: {
      token: 'test-token',
      user: { name: 'Admin', email: 'admin@example.com', user_type: 'admin' },
    },
  });
  renderAdminRoute();

  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@example.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-password' } });
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

  expect(await screen.findByText('Bulk upload console')).toBeInTheDocument();
  expect(localStorage.getItem('user_type')).toBe('admin');
});

import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import API from '../api/axios';
import Register from './Register';

jest.mock('../api/axios', () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));

beforeEach(() => {
  jest.clearAllMocks();
});

test('moves to verification and offers resend when account creation succeeded but email delivery failed', async () => {
  API.post.mockRejectedValue({
    response: {
      status: 503,
      data: {
        accountPendingVerification: true,
        message: "Your account is pending email verification, but we couldn't send the code.",
      },
    },
  });

  render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>,
  );

  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Test Player' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'player@example.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'valid-password' } });
  fireEvent.click(screen.getByRole('button', { name: /create account/i }));

  expect(await screen.findByRole('heading', { name: 'Verify your email' })).toBeInTheDocument();
  expect(await screen.findByRole('alert')).toHaveTextContent(/pending email verification/i);
  expect(screen.getByRole('button', { name: 'Resend code' })).toBeInTheDocument();
  expect(API.post).toHaveBeenCalledWith('/register', {
    name: 'Test Player',
    email: 'player@example.com',
    password: 'valid-password',
  });
});

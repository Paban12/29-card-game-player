import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from './utils';
import { Login, Register, ForgotPassword, MobileLogin } from '../pages/Auth';

vi.mock('../api/authApi', () => {
  const m = { login: vi.fn(), register: vi.fn(), requestOtp: vi.fn(), verifyOtp: vi.fn(), logout: vi.fn(), forgotPassword: vi.fn() };
  return { default: m, authApi: m };
});
import { authApi } from '../api/authApi';

const session = { user: { id: 'u1', username: 'neo' }, accessToken: 'a', refreshToken: 'r' };
const routes = (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/forgot-password" element={<ForgotPassword />} />
    <Route path="/otp" element={<MobileLogin />} />
    <Route path="/" element={<div>HOME</div>} />
    <Route path="/profile-setup" element={<div>SETUP</div>} />
  </Routes>
);

beforeEach(() => vi.clearAllMocks());

describe('Login', () => {
  it('validates required fields', async () => {
    renderWithProviders(null, { route: '/login', routes });
    await userEvent.click(screen.getByRole('button', { name: /login/i }));
    expect(screen.getByText(/enter your password/i)).toBeInTheDocument();
    expect(authApi.login).not.toHaveBeenCalled();
  });

  it('logs in, stores the session and navigates home', async () => {
    authApi.login.mockResolvedValue(session);
    const { store } = renderWithProviders(null, { route: '/login', routes });
    await userEvent.type(screen.getByLabelText(/username, email/i), 'neo');
    await userEvent.type(screen.getByLabelText(/^password/i), 'secret123');
    await userEvent.click(screen.getByRole('button', { name: /login/i }));
    await waitFor(() => expect(screen.getByText('HOME')).toBeInTheDocument());
    expect(authApi.login).toHaveBeenCalledWith({ identifier: 'neo', password: 'secret123' });
    expect(store.getState().auth.user.username).toBe('neo');
    expect(JSON.parse(localStorage.getItem('p29_tokens')).accessToken).toBe('a');
  });

  it('shows the server error', async () => {
    authApi.login.mockRejectedValue({ normalized: { message: 'Invalid credentials' } });
    renderWithProviders(null, { route: '/login', routes });
    await userEvent.type(screen.getByLabelText(/username, email/i), 'neo');
    await userEvent.type(screen.getByLabelText(/^password/i), 'bad');
    await userEvent.click(screen.getByRole('button', { name: /login/i }));
    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument();
  });
});

describe('Register', () => {
  it('rejects mismatched passwords', async () => {
    renderWithProviders(null, { route: '/register', routes });
    await userEvent.type(screen.getByLabelText(/^username/i), 'neo');
    await userEvent.type(screen.getByLabelText(/^email/i), 'neo@x.com');
    await userEvent.type(screen.getByLabelText(/^password/i), 'password1');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'password2');
    await userEvent.click(screen.getByRole('button', { name: /register/i }));
    expect(screen.getByText(/do not match/i)).toBeInTheDocument();
    expect(authApi.register).not.toHaveBeenCalled();
  });

  it('registers and goes to profile setup', async () => {
    authApi.register.mockResolvedValue(session);
    renderWithProviders(null, { route: '/register', routes });
    await userEvent.type(screen.getByLabelText(/^username/i), 'neo');
    await userEvent.type(screen.getByLabelText(/^email/i), 'neo@x.com');
    await userEvent.type(screen.getByLabelText(/^password/i), 'password1');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'password1');
    await userEvent.click(screen.getByRole('button', { name: /register/i }));
    await waitFor(() => expect(screen.getByText('SETUP')).toBeInTheDocument());
    expect(authApi.register).toHaveBeenCalledWith({ username: 'neo', email: 'neo@x.com', password: 'password1' });
  });
});

describe('Auth screens (mockup layout)', () => {
  it('login shows title, subtitle, OTP button and footer links', () => {
    renderWithProviders(null, { route: '/login', routes });
    expect(screen.getByRole('heading', { name: 'Welcome Back' })).toBeInTheDocument();
    expect(screen.getByText('Login to your account')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /login with mobile otp/i })).toHaveAttribute('href', '/otp');
    expect(screen.getByRole('link', { name: /forgot password\?/i })).toHaveAttribute('href', '/forgot-password');
    expect(screen.getByRole('link', { name: /create account/i })).toHaveAttribute('href', '/register');
    expect(screen.getByPlaceholderText('Username, email or mobile')).toBeInTheDocument();
  });

  it('toggles password visibility', async () => {
    renderWithProviders(null, { route: '/login', routes });
    const input = screen.getByLabelText(/^password/i);
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show' }));
    expect(input).toHaveAttribute('type', 'text');
    await userEvent.click(screen.getByRole('button', { name: 'Hide' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('register shows inline errors and a confirm mismatch', async () => {
    renderWithProviders(null, { route: '/register', routes });
    expect(screen.getByText('8+ characters, with a letter and a number')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /register/i }));
    expect(screen.getByText('Choose a username')).toBeInTheDocument();
    expect(screen.getByText('Enter your email')).toBeInTheDocument();
    expect(screen.getByLabelText(/^username/i)).toHaveAttribute('aria-invalid', 'true');
    await userEvent.type(screen.getByLabelText(/^username/i), 'ab');
    expect(screen.getByText('Username must be at least 3 characters')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/^password/i), 'password1');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'nope');
    await userEvent.click(screen.getByRole('button', { name: /register/i }));
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Create Account' })).toBeInTheDocument();
  });

  it('forgot password shows Send Reset Link and Back to Login', () => {
    renderWithProviders(null, { route: '/forgot-password', routes });
    expect(screen.getByRole('heading', { name: 'Forgot Password' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send reset link/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to login/i })).toHaveAttribute('href', '/login');
  });

  it('mobile OTP screen renders the mobile field', () => {
    renderWithProviders(null, { route: '/otp', routes });
    expect(screen.getByLabelText(/mobile number/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send otp/i })).toBeInTheDocument();
  });
});
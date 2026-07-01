import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import authReducer from '../../features/auth/authSlice';
import RequireAuth from './RequireAuth';

const renderWithAuthState = (authState) => {
  const store = configureStore({ reducer: { auth: authReducer }, preloadedState: { auth: authState } });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route
            path="/dashboard"
            element={(
              <RequireAuth>
                <div>Protected Content</div>
              </RequireAuth>
            )}
          />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

describe('RequireAuth', () => {
  test('shows a loading indicator while the session is still resolving, without redirecting', () => {
    renderWithAuthState({ user: null, accessToken: null, status: 'loading' });
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
  });

  test('redirects to /login once the session resolves to unauthenticated', () => {
    renderWithAuthState({ user: null, accessToken: null, status: 'unauthenticated' });
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  test('renders protected content once authenticated', () => {
    renderWithAuthState({ user: { id: '1', role: 'student' }, accessToken: 'tok', status: 'authenticated' });
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });
});

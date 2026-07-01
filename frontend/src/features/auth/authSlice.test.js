import { describe, expect, test } from 'vitest';
import authReducer, { setCredentials, logout } from './authSlice';

describe('authSlice', () => {
  test('starts in a loading state with no user', () => {
    const state = authReducer(undefined, { type: '@@INIT' });
    expect(state).toEqual({ user: null, accessToken: null, status: 'loading' });
  });

  test('setCredentials stores the user and token and marks the session authenticated', () => {
    const state = authReducer(
      { user: null, accessToken: null, status: 'loading' },
      setCredentials({ user: { id: '1', name: 'Ada' }, accessToken: 'token-abc' }),
    );
    expect(state).toEqual({ user: { id: '1', name: 'Ada' }, accessToken: 'token-abc', status: 'authenticated' });
  });

  test('setCredentials with only an accessToken preserves the existing user', () => {
    const state = authReducer(
      { user: { id: '1', name: 'Ada' }, accessToken: 'old-token', status: 'authenticated' },
      setCredentials({ accessToken: 'new-token' }),
    );
    expect(state.user).toEqual({ id: '1', name: 'Ada' });
    expect(state.accessToken).toBe('new-token');
  });

  test('setCredentials can keep the session in loading while the profile finishes restoring', () => {
    const state = authReducer(
      { user: null, accessToken: null, status: 'loading' },
      setCredentials({ accessToken: 'bootstrap-token', status: 'loading' }),
    );
    expect(state.accessToken).toBe('bootstrap-token');
    expect(state.status).toBe('loading');
  });

  test('logout clears the session and marks it unauthenticated', () => {
    const state = authReducer(
      { user: { id: '1', name: 'Ada' }, accessToken: 'token-abc', status: 'authenticated' },
      logout(),
    );
    expect(state).toEqual({ user: null, accessToken: null, status: 'unauthenticated' });
  });
});

import { createSlice } from '@reduxjs/toolkit';

// The access token intentionally lives only in memory (Redux state), never in
// localStorage/sessionStorage — an XSS payload that can run JS can always make
// live requests anyway, but it shouldn't be able to read a token that outlives
// the page and exfiltrate it at leisure. Session continuity across reloads comes
// from the httpOnly refresh cookie via a silent refresh on app boot (see
// AuthBootstrap), not from client-readable storage.
const initialState = {
  user: null,
  accessToken: null,
  // 'loading' until the initial silent-refresh-on-boot resolves one way or the other.
  status: 'loading',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { user, accessToken, status } = action.payload;
      if (user) state.user = user;
      if (accessToken) state.accessToken = accessToken;
      if (status) {
        state.status = status;
      } else if (state.user && state.accessToken) {
        state.status = 'authenticated';
      }
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.status = 'unauthenticated';
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;

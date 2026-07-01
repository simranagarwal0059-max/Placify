import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useRefreshMutation, useLazyGetMeQuery } from '../../services/api';
import { logout, setCredentials } from '../../features/auth/authSlice';

// Runs once on app load: exchanges the httpOnly refresh cookie (if any) for a fresh
// access token, so a page reload doesn't require a full re-login even though the
// access token itself is never persisted client-side (see authSlice.js). The refresh
// endpoint only returns a token, not the user profile, so a follow-up /auth/me fetch
// populates state.auth.user once the new token is in the store.
const AuthBootstrap = ({ children }) => {
  const dispatch = useDispatch();
  const [refresh] = useRefreshMutation();
  const [getMe] = useLazyGetMeQuery();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await refresh().unwrap();
        const accessToken = response?.data?.accessToken;
        if (!accessToken) throw new Error('No access token returned');
        if (cancelled) return;

        dispatch(setCredentials({ accessToken, status: 'loading' }));
        const meResponse = await getMe().unwrap();
        if (cancelled) return;
        dispatch(setCredentials({ user: meResponse?.data?.user, accessToken, status: 'authenticated' }));
      } catch (err) {
        if (!cancelled) dispatch(logout());
      }
    })();

    return () => {
      cancelled = true;
    };
    // Runs exactly once on mount — refresh/getMe/dispatch identities are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return children;
};

export default AuthBootstrap;

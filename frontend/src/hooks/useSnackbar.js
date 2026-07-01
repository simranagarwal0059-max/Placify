import { useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { showSnackbar } from '../features/snackbar/snackbarSlice';

export const useSnackbar = () => {
  const dispatch = useDispatch();

  // Memoized so the returned object is referentially stable across renders —
  // otherwise every consumer that lists it in a useEffect dependency array
  // would re-run that effect on every render (dispatch itself is already stable).
  return useMemo(() => ({
    success: (message) => dispatch(showSnackbar({ message, type: 'success' })),
    error: (message) => dispatch(showSnackbar({ message, type: 'error' })),
    info: (message) => dispatch(showSnackbar({ message, type: 'info' })),
  }), [dispatch]);
};

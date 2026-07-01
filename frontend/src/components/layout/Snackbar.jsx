import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { hideSnackbar } from '../../features/snackbar/snackbarSlice';

const typeStyles = {
  success: 'bg-emerald-600 text-white',
  error: 'bg-red-600 text-white',
  info: 'bg-slate-800 text-white',
};

const Snackbar = () => {
  const dispatch = useDispatch();
  const { open, message, type } = useSelector((state) => state.snackbar);

  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => dispatch(hideSnackbar()), 3500);
    return () => clearTimeout(timer);
  }, [open, dispatch]);

  if (!open) return null;

  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 px-4">
      <div
        role="alert"
        className={`pointer-events-auto flex min-w-[280px] max-w-md items-center gap-3 rounded-xl px-5 py-3.5 text-sm font-medium shadow-xl ${typeStyles[type] || typeStyles.info}`}
      >
        <span className="flex-1">{message}</span>
        <button
          type="button"
          onClick={() => dispatch(hideSnackbar())}
          className="rounded-md p-1 opacity-80 hover:opacity-100"
          aria-label="Dismiss"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default Snackbar;

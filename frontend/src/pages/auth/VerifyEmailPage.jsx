import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useVerifyEmailMutation } from '../../services/api';
import { setCredentials } from '../../features/auth/authSlice';
import { useSnackbar } from '../../hooks/useSnackbar';

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const snackbar = useSnackbar();
  const [verifyEmail] = useVerifyEmailMutation();
  const [status, setStatus] = useState({ message: 'Verifying your email...', success: null });

  useEffect(() => {
    const token = searchParams.get('token');
    const id = searchParams.get('id');

    if (!token || !id) {
      setStatus({ success: false, message: 'Verification link is missing or invalid.' });
      snackbar.error('Verification link is missing or invalid.');
      return;
    }

    const verify = async () => {
      try {
        const response = await verifyEmail({ token, id }).unwrap();
        const accessToken = response.data?.accessToken;
        const user = response.data?.user;

        if (accessToken && user) {
          dispatch(setCredentials({ user, accessToken }));
          setStatus({ success: true, message: response.message || 'Email verified successfully. Redirecting to dashboard...' });
          snackbar.success('Email verified! Logging you in...');
          window.setTimeout(() => navigate('/dashboard'), 1500);
        } else {
          setStatus({ success: true, message: response.message || 'Email verified successfully. You can now login.' });
          snackbar.success('Email verified! You can now login.');
          window.setTimeout(() => navigate('/login'), 2500);
        }
      } catch (error) {
        const msg = error?.data?.message || 'Verification failed. Please try again or contact support.';
        setStatus({ success: false, message: msg });
        snackbar.error(msg);
      }
    };

    verify();
  }, [searchParams, verifyEmail, dispatch, navigate, snackbar]);

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4 py-12">
      <section className="w-full max-w-xl rounded-3xl bg-slate-900/90 p-10 shadow-2xl shadow-black/30 backdrop-blur">
        <div className="mb-8 text-center">
          <p className="text-sm uppercase tracking-[0.35em] text-indigo-300">Email Verification</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Verify your account</h1>
        </div>
        <div className="rounded-3xl border border-slate-700 bg-slate-950/90 p-8 text-center">
          <p className={`text-base ${status.success === true ? 'text-emerald-300' : status.success === false ? 'text-red-400' : 'text-slate-300'}`}>
            {status.message}
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link
              to="/login"
              className="rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Go to Login
            </Link>
            <Link
              to="/"
              className="rounded-2xl border border-slate-700 bg-slate-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Return Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default VerifyEmailPage;

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLoginMutation } from '../../services/api';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../features/auth/authSlice';
import { useSnackbar } from '../../hooks/useSnackbar';
import PasswordInput from '../../components/ui/PasswordInput';

const LoginPage = () => {
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useDispatch();
  const snackbar = useSnackbar();
  const [form, setForm] = useState({ email: '', password: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      email: form.email.trim().toLowerCase(),
      password: form.password,
    };

    if (!payload.email || !payload.password) {
      snackbar.error('Email and password are required.');
      return;
    }

    try {
      const response = await login(payload).unwrap();
      const user = response.data?.user;
      const accessToken = response.data?.accessToken;
      dispatch(setCredentials({ user, accessToken }));
      snackbar.success(`Welcome back, ${user?.name || 'user'}!`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      snackbar.error(err?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4 py-12">
      <section className="w-full max-w-xl rounded-3xl bg-slate-900/90 p-10 shadow-2xl shadow-black/30 backdrop-blur">
        <div className="mb-8 text-center">
          <p className="text-sm uppercase tracking-[0.35em] text-indigo-300">Sign in</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Welcome back</h1>
          <p className="mt-3 text-sm text-slate-400">Access your Campus Network account.</p>
        </div>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-200">
            Email address
            <input
              id="login-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500"
              placeholder="you@university.edu"
              required
            />
          </label>
          <label className="block text-sm font-medium text-slate-200">
            Password
            <PasswordInput
              id="login-password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Password"
              required
              className="mt-2"
              inputClassName="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-indigo-500"
            />
          </label>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {isLoading ? 'Logging in…' : 'Login'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">
          Don&apos;t have an account? <Link to="/register" className="text-indigo-400 hover:text-indigo-300">Register</Link>
        </p>
        <p className="mt-2 text-center text-sm text-slate-400">
          <Link to="/forgot-password" className="text-indigo-400 hover:text-indigo-300">Forgot password?</Link>
        </p>
      </section>
    </main>
  );
};

export default LoginPage;

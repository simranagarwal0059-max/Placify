import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useResetPasswordMutation } from '../../services/api';
import { useSnackbar } from '../../hooks/useSnackbar';
import PasswordInput from '../../components/ui/PasswordInput';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const [form, setForm] = useState({ password: '', confirmPassword: '' });

  const token = searchParams.get('token');
  const id = searchParams.get('id');
  const linkValid = Boolean(token && id);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) {
      snackbar.error('Password must be at least 8 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      snackbar.error('Passwords do not match.');
      return;
    }

    try {
      const response = await resetPassword({ token, id, password: form.password }).unwrap();
      snackbar.success(response.message || 'Password reset successfully. Please log in.');
      navigate('/login', { replace: true });
    } catch (err) {
      snackbar.error(err?.data?.message || 'Reset link invalid or expired.');
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4 py-12">
      <section className="w-full max-w-xl rounded-3xl bg-slate-900/90 p-10 shadow-2xl">
        <h1 className="text-3xl font-semibold">Reset Password</h1>
        <p className="mt-3 text-sm text-slate-400">Choose a new password for your account.</p>

        {!linkValid ? (
          <p className="mt-8 text-sm text-red-400">
            This reset link is missing or invalid. Please request a new one.
          </p>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-slate-200">
              New password
              <PasswordInput
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="New password"
                required
                className="mt-2"
                inputClassName="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 pr-12 text-sm text-white outline-none focus:border-indigo-500"
              />
            </label>
            <label className="block text-sm font-medium text-slate-200">
              Confirm new password
              <PasswordInput
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm new password"
                required
                className="mt-2"
                inputClassName="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 pr-12 text-sm text-white outline-none focus:border-indigo-500"
              />
            </label>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {isLoading ? 'Resetting…' : 'Reset Password'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-400">
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300">Back to Login</Link>
        </p>
      </section>
    </main>
  );
};

export default ResetPasswordPage;

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForgotPasswordMutation } from '../../services/api';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(null);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const response = await forgotPassword({ email: email.trim().toLowerCase() }).unwrap();
      setMessage(response.message || 'If the email exists, a reset link has been sent.');
    } catch (err) {
      // The backend intentionally returns a generic success message even when the
      // email doesn't exist (prevents account enumeration) — an error here means a
      // genuine failure (e.g. rate limited), so it's fine to surface it directly.
      setMessage(err?.data?.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4 py-12">
      <section className="w-full max-w-xl rounded-3xl bg-slate-900/90 p-10 shadow-2xl">
        <h1 className="text-3xl font-semibold">Forgot Password</h1>
        <p className="mt-3 text-sm text-slate-400">Enter your email to receive reset instructions.</p>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-200">
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
              required
            />
          </label>
          {message && <p className="text-sm text-green-400">{message}</p>}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {isLoading ? 'Sending…' : 'Send Reset Link'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300">Back to Login</Link>
        </p>
      </section>
    </main>
  );
};

export default ForgotPasswordPage;

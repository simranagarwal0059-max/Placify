import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useRegisterMutation } from '../../services/api';
import { useSnackbar } from '../../hooks/useSnackbar';
import PasswordInput from '../../components/ui/PasswordInput';

const RegisterPage = () => {
  const [register, { isLoading }] = useRegisterMutation();
  const snackbar = useSnackbar();
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'student',
    enrollmentNumber: '', batchYear: '', universityEmail: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (!form.name.trim()) return 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Please enter a valid email address.';
    if (form.password.length < 8) return 'Password must be at least 8 characters.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      snackbar.error(validationError);
      return;
    }

    try {
      const response = await register({
        ...form,
        batchYear: form.batchYear ? Number(form.batchYear) : undefined,
      }).unwrap();
      snackbar.success(response.message || 'Account created! Please verify your email.');
    } catch (err) {
      snackbar.error(err?.data?.message || 'Registration failed');
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-800 text-white flex items-center justify-center px-4 py-12">
      <section className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-slate-900/90 p-10 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <div className="mb-8 text-center">
          <p className="text-sm uppercase tracking-[0.35em] text-indigo-300">Create account</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Register for Campus Network</h1>
          <p className="mt-3 text-sm text-slate-400">Choose your role and connect with your campus community.</p>
        </div>
        <form className="grid gap-5" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-200" htmlFor="register-name">
            Full name
            <input
              id="register-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500"
              placeholder="Full name"
              required
            />
          </label>
          <label className="block text-sm font-medium text-slate-200" htmlFor="register-email">
            University email
            <input
              id="register-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500"
              placeholder="University email"
              required
            />
          </label>
          <label className="block text-sm font-medium text-slate-200" htmlFor="register-password">
            Password
            <PasswordInput
              id="register-password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Password"
              required
              className="mt-2"
              inputClassName="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-indigo-500"
            />
          </label>
          <label className="block text-sm font-medium text-slate-200" htmlFor="register-role">
            Role
          </label>
          <select
            id="register-role"
            name="role"
            value={form.role}
            onChange={handleChange}
            className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500"
          >
            <option value="student">Student</option>
            <option value="alumni">Alumni</option>
            <option value="faculty">Faculty</option>
            <option value="placement">Placement Officer</option>
          </select>
          {form.role === 'alumni' && (
            <>
              <input
                name="enrollmentNumber"
                type="text"
                value={form.enrollmentNumber}
                onChange={handleChange}
                className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500"
                placeholder="Enrollment number"
              />
              <input
                name="batchYear"
                type="number"
                value={form.batchYear}
                onChange={handleChange}
                className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500"
                placeholder="Passing year"
              />
              <input
                name="universityEmail"
                type="email"
                value={form.universityEmail}
                onChange={handleChange}
                className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500"
                placeholder="University email (optional)"
              />
            </>
          )}
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {isLoading ? 'Creating account…' : 'Register'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">
          Already registered? <Link to="/login" className="text-indigo-400 hover:text-indigo-300">Login</Link>
        </p>
      </section>
    </main>
  );
};

export default RegisterPage;

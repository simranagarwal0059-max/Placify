import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import { useLogoutMutation } from '../../services/api';
import { getNavForRole } from '../../config/navConfig';
import { useSnackbar } from '../../hooks/useSnackbar';
import { useTheme } from '../../contexts/ThemeContext';

const AppLayout = () => {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const navItems = getNavForRole(user?.role);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDark, toggle } = useTheme();
  const [logoutRequest] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      // Revokes the refresh token server-side — without this the httpOnly refresh
      // cookie stays valid and a stolen/retained cookie could still mint new sessions.
      await logoutRequest().unwrap();
    } catch (err) {
      // Best-effort — still clear local session state below even if the request fails.
    }
    dispatch(logout());
    snackbar.info('You have been logged out successfully.');
    navigate('/login');
  };

  const sidebarContent = (
    <>
      <div className="shrink-0 border-b border-[var(--border)] bg-[var(--sidebar)] px-5 py-5">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="flex items-center gap-3 text-lg font-semibold text-[var(--heading)]" onClick={() => setMobileOpen(false)}>
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-indigo-600 text-xs font-bold text-white" aria-hidden="true">CN</span>
            <span>Campus Network</span>
          </Link>
        </div>
        <p className="mt-1 text-xs font-medium uppercase tracking-wider text-indigo-500 dark:text-indigo-400">{user?.role}</p>
        <p className="mt-1 truncate text-sm text-[var(--muted)]">{user?.name}</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-0.5">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-[var(--text)] hover:bg-[var(--surface)] hover:text-[var(--heading)]'
                  }`
                }
              >
                <span className="text-base" aria-hidden="true">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-[var(--border)] p-4">
        <div className="mb-3 flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Theme</span>
          <button
            type="button"
            onClick={toggle}
            className="rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-xs font-medium text-[var(--heading)] transition hover:bg-[var(--surface)]"
          >
            {isDark ? 'Light' : 'Dark'}
          </button>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-medium text-[var(--heading)] transition hover:bg-red-50 hover:text-red-600 hover:border-red-200"
        >
          Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Side panel — always fixed on desktop, slide-in on mobile */}
      <aside
        className={`${isDark ? 'dark' : ''} fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--border)] bg-[var(--sidebar)] shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Main area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top bar (mobile menu + page context) */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[var(--border)] bg-[var(--sidebar)] px-4 py-3 shadow-sm lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-[var(--border)] p-2 text-[var(--heading)] hover:bg-[var(--surface)]"
            aria-label="Open menu"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-indigo-600 text-xs font-bold text-white" aria-hidden="true">CN</span>
            <span className="text-sm font-semibold text-[var(--heading)]">Campus Network</span>
          </div>
        </header>

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;

import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PageShell from '../../components/layout/PageShell';
import { getModulesForRole } from '../../config/navConfig';
import { useGetDashboardSummaryQuery } from '../../services/api';

const DashboardPage = () => {
  const user = useSelector((state) => state.auth.user);
  const modules = getModulesForRole(user?.role);

  const { data: summaryData, isLoading: summaryLoading, isError: summaryError } = useGetDashboardSummaryQuery();

  const summary = summaryData?.data?.summary || {};
  const connectionsCount = summary.connectionsCount ?? 0;
  const unreadCount = summary.unreadNotificationsCount ?? 0;
  const eventsCount = summary.eventsRegisteredCount ?? 0;

  return (
    <PageShell
      title={`Welcome, ${user?.name || 'Student'}`}
      subtitle="Your central university workspace — feed, mentors, referrals, jobs, and events."
    >
      {summaryError && <p className="mb-4 text-sm text-red-500">Could not load dashboard summary. Please try again later.</p>}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Connections', value: `${connectionsCount} active`, accent: 'blue', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 20a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
            </svg>
          ) },
          { label: 'Notifications', value: `${unreadCount} unread`, accent: 'purple', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4a2 2 0 0 1-.6-1.4V11a5.99 5.99 0 0 0-4-5.65V4a2 2 0 1 0-4 0v1.35A6 6 0 0 0 4 11v3.2a2 2 0 0 1-.6 1.4L2 17h5m8 0a3 3 0 1 1-6 0" />
            </svg>
          ) },
          { label: 'Events', value: `${eventsCount} registered`, accent: 'orange', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
              <rect x="3" y="4" width="18" height="17" rx="2" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          ) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 py-4 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full ${stat.accent === 'purple' ? 'bg-[#8B5CF6] text-white' : stat.accent === 'orange' ? 'bg-[#F59E0B] text-white' : 'bg-[#2563EB] text-white'}`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">{stat.label}</p>
                <p className="mt-1 text-lg font-bold text-[var(--heading)]">{summaryLoading ? '…' : stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-lg font-semibold text-[var(--heading)]">Explore modules</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map((module) => (
          <Link
            key={module.path}
            to={module.path}
            className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            <h2 className="text-lg font-semibold">{module.title}</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">{module.description}</p>
          </Link>
        ))}
      </div>
    </PageShell>
  );
};

export default DashboardPage;

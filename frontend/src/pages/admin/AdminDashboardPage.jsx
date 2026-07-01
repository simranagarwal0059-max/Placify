import PageShell from '../../components/layout/PageShell';
import { useGetAdminStatsQuery, useGetAdminUsersQuery, useGetPendingAlumniQuery, useVerifyAlumniMutation } from '../../services/api';
import { useSnackbar } from '../../hooks/useSnackbar';

const AdminDashboardPage = () => {
  const snackbar = useSnackbar();
  const { data: statsData, isLoading: statsLoading, isError: statsError } = useGetAdminStatsQuery();
  const { data: usersData, isLoading: usersLoading, isError: usersError } = useGetAdminUsersQuery();
  const { data: pendingData, isLoading: pendingLoading, isError: pendingError } = useGetPendingAlumniQuery();
  const [verifyAlumni] = useVerifyAlumniMutation();

  const stats = statsData?.data?.stats || {};
  const users = usersData?.data?.users || [];
  const pendingAlumni = pendingData?.data?.alumni || [];

  const handleVerify = async (id) => {
    try {
      await verifyAlumni(id).unwrap();
      snackbar.success('Alumni verified.');
    } catch (err) {
      snackbar.error(err?.data?.message || 'Failed to verify alumni.');
    }
  };

  return (
    <PageShell title="Admin Dashboard" subtitle="Manage users, verify alumni, and view analytics.">
      {statsError && <p className="text-sm text-red-500">Could not load platform stats. Please try again later.</p>}
      {statsLoading && <p className="text-sm text-slate-500">Loading stats…</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Students', value: stats.totalStudents, accent: 'blue', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 14c-3.3 0-6 1.7-6 3.8V20h12v-2.2C18 15.7 15.3 14 12 14Zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
            </svg>
          ) },
          { label: 'Alumni', value: stats.totalAlumni, accent: 'green', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 4 7l8 4 8-4-8-4Zm0 8 8-4v6l-8 4-8-4V7l8 4Z" />
            </svg>
          ) },
          { label: 'Active Users', value: stats.activeUsers, accent: 'cyan', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 19a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3M8 9a4 4 0 1 0 8 0 4 4 0 0 0-8 0Z" />
            </svg>
          ) },
          { label: 'Communities', value: stats.communitiesCount, accent: 'purple', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h10M7 12h10M7 17h6" />
            </svg>
          ) },
          { label: 'Events', value: stats.eventsCount, accent: 'orange', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
              <rect x="3" y="4" width="18" height="17" rx="2" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          ) },
          { label: 'Referrals', value: stats.referralsCount, accent: 'pink', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h10M7 12h6M7 17h4" />
            </svg>
          ) },
          { label: 'Job Applications', value: stats.jobApplications, accent: 'indigo', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h10M7 12h10M7 17h6" />
            </svg>
          ) },
          { label: 'Mentorship Sessions', value: stats.mentorshipSessions, accent: 'emerald', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 4 7v5c0 5 3.6 7.7 8 9 4.4-1.3 8-4 8-9V7l-8-4Z" />
            </svg>
          ) },
        ].map(({ label, value, accent, icon }) => (
          <article key={label} className="rounded-3xl bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition-all duration-250 hover:-translate-y-[3px] dark:bg-slate-800">
            <div className="flex items-center gap-3">
              <div className={`flex h-14 w-14 items-center justify-center rounded-full ${accent === 'green' ? 'bg-[#22C55E] text-white' : accent === 'cyan' ? 'bg-cyan-500 text-white' : accent === 'purple' ? 'bg-[#8B5CF6] text-white' : accent === 'orange' ? 'bg-[#F59E0B] text-white' : accent === 'pink' ? 'bg-pink-500 text-white' : accent === 'indigo' ? 'bg-indigo-500 text-white' : accent === 'emerald' ? 'bg-emerald-500 text-white' : 'bg-[#2563EB] text-white'}`}>
                {icon}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{value ?? 0}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section className="mt-6 rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40">
        <h2 className="text-lg font-semibold">Pending Alumni Verification</h2>
        {pendingError && <p className="mt-3 text-sm text-red-500">Could not load pending alumni. Please try again later.</p>}
        <div className="mt-4 space-y-2">
          {pendingLoading && <p className="text-sm text-slate-500">Loading…</p>}
          {pendingAlumni.map((a) => (
            <div key={a._id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
              <div>
                <p className="text-sm font-medium">{a.name}</p>
                <p className="text-xs text-slate-400">{a.email} · Batch {a.batchYear}</p>
              </div>
              <button type="button" onClick={() => handleVerify(a._id)} className="rounded-lg bg-green-600 px-3 py-1 text-xs text-white">Verify</button>
            </div>
          ))}
          {!pendingLoading && pendingAlumni.length === 0 && <p className="text-sm text-slate-500">No pending alumni.</p>}
        </div>
      </section>

      <section className="mt-6 rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40">
        <h2 className="text-lg font-semibold">All Users ({users.length})</h2>
        {usersError && <p className="mt-3 text-sm text-red-500">Could not load users. Please try again later.</p>}
        <div className="mt-4 max-h-64 overflow-y-auto space-y-1">
          {usersLoading && <p className="text-sm text-slate-500">Loading…</p>}
          {users.map((u) => (
            <p key={u._id} className="text-sm text-slate-600">{u.name} · {u.email} · {u.role} · {u.status}</p>
          ))}
        </div>
      </section>
    </PageShell>
  );
};

export default AdminDashboardPage;

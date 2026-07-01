import { useState } from 'react';
import PageShell from '../../components/layout/PageShell';
import { useGetCommunitiesQuery, useCreateCommunityMutation, useJoinCommunityMutation } from '../../services/api';
import { useSnackbar } from '../../hooks/useSnackbar';

const CommunitiesPage = () => {
  const snackbar = useSnackbar();
  const { data, isLoading, refetch } = useGetCommunitiesQuery();
  const [createCommunity] = useCreateCommunityMutation();
  const [joinCommunity] = useJoinCommunityMutation();
  const [form, setForm] = useState({ name: '', description: '', category: '' });

  const communities = data?.data?.communities || [];

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createCommunity({ ...form }).unwrap();
      snackbar.success('Community created successfully.');
      setForm({ name: '', description: '', category: '' });
      await refetch();
    } catch (err) {
      snackbar.error(err?.data?.message || 'Unable to create community.');
    }
  };

  const handleJoin = async (communityId) => {
    try {
      await joinCommunity(communityId).unwrap();
      snackbar.success('You joined the community.');
      await refetch();
    } catch (err) {
      snackbar.error(err?.data?.message || 'Unable to join community.');
    }
  };

  return (
    <PageShell title="Communities" subtitle="Join clubs, departments, and batch groups.">
      <form onSubmit={handleCreate} className="grid gap-3 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.12)] lg:grid-cols-3">
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Community name" className="rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)]" required />
        <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Category" className="rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)]" />
        <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)] lg:col-span-2" />
        <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Create</button>
      </form>

      {isLoading && <p className="text-sm text-slate-500">Loading...</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {communities.map((c) => (
          <article key={c._id} className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
            <h2 className="text-lg font-semibold text-[var(--heading)]">{c.name}</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">{c.description}</p>
            <p className="mt-2 text-xs text-[var(--muted)]">{c.memberCount} members · {c.category}</p>
            <button type="button" onClick={() => handleJoin(c._id)} className="mt-4 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white">Join</button>
          </article>
        ))}
      </div>
    </PageShell>
  );
};

export default CommunitiesPage;

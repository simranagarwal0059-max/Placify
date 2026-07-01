import { useState } from 'react';
import { useSelector } from 'react-redux';
import PageShell from '../../components/layout/PageShell';
import { useGetPostsQuery, useCreatePostMutation } from '../../services/api';

const AnnouncementsPage = () => {
  const user = useSelector((state) => state.auth.user);
  const { data, refetch } = useGetPostsQuery({ type: 'announcement' });
  const [createPost] = useCreatePostMutation();
  const [content, setContent] = useState('');

  const announcements = data?.data?.posts || [];
  const canPost = ['faculty', 'placement', 'admin'].includes(user?.role);

  return (
    <PageShell title="News & Announcements" subtitle="Official university updates from admin, faculty, and placement cell.">
      {canPost && (
        <form onSubmit={async (e) => { e.preventDefault(); await createPost({ content, type: 'announcement' }); setContent(''); refetch(); }} className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
          <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Publish an announcement..." className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] p-3 text-sm text-[var(--text)]" rows={3} required />
          <button type="submit" className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Publish</button>
        </form>
      )}
      <div className="space-y-4">
        {announcements.map((a) => (
          <article key={a._id} className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
            <p className="text-xs uppercase text-indigo-500">Announcement</p>
            <p className="mt-2 text-sm text-[var(--text)]">{a.content}</p>
            <p className="mt-2 text-xs text-[var(--muted)]">{a.author?.name} · {new Date(a.createdAt).toLocaleString()}</p>
          </article>
        ))}
        {announcements.length === 0 && <p className="text-sm text-[var(--muted)]">No announcements yet.</p>}
      </div>
    </PageShell>
  );
};

export default AnnouncementsPage;

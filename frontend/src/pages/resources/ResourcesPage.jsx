import { useState } from 'react';
import { useSelector } from 'react-redux';
import PageShell from '../../components/layout/PageShell';
import { useGetResourcesQuery, useCreateResourceMutation } from '../../services/api';

const ResourcesPage = () => {
  const user = useSelector((state) => state.auth.user);
  const { data } = useGetResourcesQuery();
  const [createResource] = useCreateResourceMutation();
  const [form, setForm] = useState({ title: '', description: '', category: 'Interview', url: '', type: 'link' });

  const resources = data?.data?.resources || [];
  const canCreate = ['faculty', 'placement', 'admin'].includes(user?.role);

  return (
    <PageShell title="Career Resource Center" subtitle="Interview guides, roadmaps, resume templates, and mock tests.">
      {canCreate && (
        <form onSubmit={async (e) => { e.preventDefault(); await createResource(form); setForm({ title: '', description: '', category: 'Interview', url: '', type: 'link' }); }} className="grid gap-3 rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40 lg:grid-cols-2">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="rounded-xl border px-3 py-2 text-sm" required />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl border px-3 py-2 text-sm">
            <option>Interview</option><option>Coding</option><option>Career Roadmap</option><option>Resume</option><option>Mock Test</option><option>Career Guide</option>
          </select>
          <input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="URL" className="rounded-xl border px-3 py-2 text-sm lg:col-span-2" />
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="rounded-xl border px-3 py-2 text-sm lg:col-span-2" rows={2} />
          <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white lg:col-span-2">Add Resource</button>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {resources.map((r) => (
          <article key={r._id} className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40">
            <p className="text-xs uppercase text-indigo-500">{r.category}</p>
            <h2 className="mt-1 text-lg font-semibold">{r.title}</h2>
            <p className="mt-2 text-sm text-slate-500">{r.description}</p>
            {r.url && <a href={r.url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-indigo-600 hover:underline">Open resource</a>}
          </article>
        ))}
        {resources.length === 0 && <p className="text-sm text-slate-500">No resources yet.</p>}
      </div>
    </PageShell>
  );
};

export default ResourcesPage;

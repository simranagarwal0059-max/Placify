import { useState } from 'react';
import PageShell from '../../components/layout/PageShell';
import { useSearchAlumniQuery } from '../../services/api';

const AlumniDirectoryPage = () => {
  const [filters, setFilters] = useState({ q: '', company: '', location: '', batchYear: '' });
  const { data, isLoading, refetch } = useSearchAlumniQuery(filters);

  const alumni = data?.data?.alumni || [];

  return (
    <PageShell title="Alumni Directory" subtitle="Search alumni by company, location, department, and batch.">
      <form onSubmit={(e) => { e.preventDefault(); refetch(); }} className="grid gap-3 rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40 sm:grid-cols-2 lg:grid-cols-4">
        <input value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} placeholder="Search..." className="rounded-xl border px-3 py-2 text-sm" />
        <input value={filters.company} onChange={(e) => setFilters({ ...filters, company: e.target.value })} placeholder="Company" className="rounded-xl border px-3 py-2 text-sm" />
        <input value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} placeholder="Location" className="rounded-xl border px-3 py-2 text-sm" />
        <input value={filters.batchYear} onChange={(e) => setFilters({ ...filters, batchYear: e.target.value })} placeholder="Batch year" className="rounded-xl border px-3 py-2 text-sm" />
        <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white sm:col-span-2 lg:col-span-4">Search</button>
      </form>

      {isLoading && <p className="text-sm text-slate-500">Searching...</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {alumni.map((a) => (
          <article key={a._id} className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40">
            <h2 className="text-lg font-semibold">{a.user?.name}</h2>
            <p className="text-sm text-slate-500">{a.company} · {a.designation}</p>
            <p className="mt-1 text-sm text-slate-600">{a.location}</p>
            <p className="mt-2 text-xs text-slate-400">Batch {a.user?.batchYear} · {a.department}</p>
          </article>
        ))}
      </div>
    </PageShell>
  );
};

export default AlumniDirectoryPage;

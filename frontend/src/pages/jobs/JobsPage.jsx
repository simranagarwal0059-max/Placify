import { useState } from 'react';
import { useSelector } from 'react-redux';
import PageShell from '../../components/layout/PageShell';
import { useGetJobsQuery, useCreateJobMutation, useApplyJobMutation } from '../../services/api';
import { useSnackbar } from '../../hooks/useSnackbar';

const JobsPage = () => {
  const snackbar = useSnackbar();
  const user = useSelector((state) => state.auth.user);
  const { data, isLoading, refetch } = useGetJobsQuery();
  const [createJob] = useCreateJobMutation();
  const [applyJob] = useApplyJobMutation();
  const [form, setForm] = useState({ title: '', company: '', description: '', location: '', type: 'Internship' });

  const jobs = data?.data?.jobs || [];
  const canPost = ['alumni', 'placement', 'faculty', 'admin'].includes(user?.role);
  const [posting, setPosting] = useState(false);
  const [applyingId, setApplyingId] = useState(null);
  const [applyForms, setApplyForms] = useState({});
  const [submittingApplyId, setSubmittingApplyId] = useState(null);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      snackbar.error('Job title is required.');
      return;
    }
    setPosting(true);
    try {
      await createJob({ ...form }).unwrap();
      snackbar.success('Job posted successfully.');
      setForm({ title: '', company: '', description: '', location: '', type: 'Internship' });
      await refetch();
    } catch (err) {
      snackbar.error(err?.data?.message || 'Unable to post this job.');
    } finally {
      setPosting(false);
    }
  };

  const handleApply = async (jobId) => {
    const applyForm = applyForms[jobId] || { resumeUrl: '', coverLetter: '' };
    if (!applyForm.resumeUrl.trim()) {
      snackbar.error('Please provide a resume URL before applying.');
      return;
    }
    setSubmittingApplyId(jobId);
    try {
      await applyJob({ id: jobId, resumeUrl: applyForm.resumeUrl.trim(), coverLetter: applyForm.coverLetter?.trim() }).unwrap();
      snackbar.success('Application submitted.');
      setApplyingId(null);
      setApplyForms((prev) => ({ ...prev, [jobId]: { resumeUrl: '', coverLetter: '' } }));
      await refetch();
    } catch (err) {
      snackbar.error(err?.data?.message || 'Unable to submit application.');
    } finally {
      setSubmittingApplyId(null);
    }
  };

  return (
    <PageShell title="Jobs & Internships" subtitle="Search roles, save opportunities, and apply.">
      {canPost && (
        <form onSubmit={handleCreate} className="grid gap-3 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.12)] lg:grid-cols-2">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Job title" className="rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)]" required />
          <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company" className="rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)]" />
          <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location" className="rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)]" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)]">
            <option>Internship</option><option>Full-time</option><option>Part-time</option><option>Contract</option>
          </select>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)] lg:col-span-2" rows={3} />
          <button type="submit" disabled={posting} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 lg:col-span-2">
            {posting ? 'Posting…' : 'Post Job'}
          </button>
        </form>
      )}

      {isLoading && <p className="text-sm text-slate-500">Loading jobs...</p>}

      <div className="space-y-4">
        {jobs.map((job) => (
          <article key={job._id} className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
            <h2 className="text-lg font-semibold text-[var(--heading)]">{job.title}</h2>
            <p className="text-sm text-[var(--muted)]">{job.company} · {job.location} · {job.type}</p>
            <p className="mt-2 text-sm text-[var(--text)]">{job.description}</p>
            {applyingId === job._id ? (
              <div className="mt-4 space-y-2">
                <input
                  value={applyForms[job._id]?.resumeUrl || ''}
                  onChange={(e) => setApplyForms((prev) => ({ ...prev, [job._id]: { ...prev[job._id], resumeUrl: e.target.value } }))}
                  placeholder="Resume URL (required)"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)]"
                />
                <textarea
                  value={applyForms[job._id]?.coverLetter || ''}
                  onChange={(e) => setApplyForms((prev) => ({ ...prev, [job._id]: { ...prev[job._id], coverLetter: e.target.value } }))}
                  placeholder="Cover letter (optional)"
                  rows={2}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)]"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={submittingApplyId === job._id}
                    onClick={() => handleApply(job._id)}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {submittingApplyId === job._id ? 'Submitting…' : 'Submit Application'}
                  </button>
                  <button type="button" onClick={() => setApplyingId(null)} className="rounded-xl border px-4 py-2 text-sm">Cancel</button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setApplyingId(job._id)} className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Apply</button>
            )}
          </article>
        ))}
        {!isLoading && jobs.length === 0 && <p className="text-sm text-slate-500">No jobs posted yet.</p>}
      </div>
    </PageShell>
  );
};

export default JobsPage;

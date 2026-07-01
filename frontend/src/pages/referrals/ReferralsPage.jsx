import { useState } from 'react';
import { useSelector } from 'react-redux';
import PageShell from '../../components/layout/PageShell';
import {
  useGetReferralsQuery, useCreateReferralMutation, useApplyReferralMutation, useGetMyReferralApplicationsQuery,
} from '../../services/api';
import { useSnackbar } from '../../hooks/useSnackbar';

const ReferralsPage = () => {
  const user = useSelector((state) => state.auth.user);
  const snackbar = useSnackbar();
  const { data, isLoading: referralsLoading, isError: referralsError } = useGetReferralsQuery();
  const { data: appsData, isLoading: appsLoading } = useGetMyReferralApplicationsQuery();
  const [createReferral] = useCreateReferralMutation();
  const [applyReferral] = useApplyReferralMutation();
  const [form, setForm] = useState({ title: '', company: '', eligibility: '', location: '' });
  const [posting, setPosting] = useState(false);
  const [applyingId, setApplyingId] = useState(null);
  const [resumeUrls, setResumeUrls] = useState({});
  const [submittingApplyId, setSubmittingApplyId] = useState(null);

  const referrals = data?.data?.referrals || [];
  const applications = appsData?.data?.applications || [];
  const canCreate = ['alumni', 'placement', 'admin'].includes(user?.role);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      snackbar.error('Referral title is required.');
      return;
    }
    setPosting(true);
    try {
      await createReferral(form).unwrap();
      snackbar.success('Referral posted successfully.');
      setForm({ title: '', company: '', eligibility: '', location: '' });
    } catch (err) {
      snackbar.error(err?.data?.message || 'Unable to post this referral.');
    } finally {
      setPosting(false);
    }
  };

  const handleApply = async (referralId) => {
    const resumeUrl = (resumeUrls[referralId] || '').trim();
    if (!resumeUrl) {
      snackbar.error('Please provide a resume URL before applying.');
      return;
    }
    setSubmittingApplyId(referralId);
    try {
      await applyReferral({ id: referralId, resumeUrl }).unwrap();
      snackbar.success('Application submitted.');
      setApplyingId(null);
      setResumeUrls((prev) => ({ ...prev, [referralId]: '' }));
    } catch (err) {
      snackbar.error(err?.data?.message || 'Unable to submit application.');
    } finally {
      setSubmittingApplyId(null);
    }
  };

  return (
    <PageShell title="Referral Management" subtitle="Alumni post opportunities. Students apply and track status.">
      {canCreate && (
        <form onSubmit={handleCreate} className="grid gap-3 rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40 lg:grid-cols-2">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Referral title" className="rounded-xl border px-3 py-2 text-sm" required />
          <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company" className="rounded-xl border px-3 py-2 text-sm" />
          <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location" className="rounded-xl border px-3 py-2 text-sm" />
          <input value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} placeholder="Eligibility" className="rounded-xl border px-3 py-2 text-sm" />
          <button type="submit" disabled={posting} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 lg:col-span-2">
            {posting ? 'Posting…' : 'Post Referral'}
          </button>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40">
          <h2 className="text-lg font-semibold">Open Referrals</h2>
          {referralsError && <p className="mt-3 text-sm text-red-500">Could not load referrals. Please try again later.</p>}
          <div className="mt-4 space-y-3">
            {referralsLoading && <p className="text-sm text-slate-500">Loading referrals…</p>}
            {referrals.map((r) => (
              <div key={r._id} className="rounded-xl border border-slate-100 p-4">
                <p className="font-medium">{r.title}</p>
                <p className="text-sm text-slate-500">{r.company} · {r.location}</p>
                <p className="mt-1 text-sm text-slate-600">{r.eligibility}</p>
                {user?.role === 'student' && (
                  applyingId === r._id ? (
                    <div className="mt-3 space-y-2">
                      <input
                        value={resumeUrls[r._id] || ''}
                        onChange={(e) => setResumeUrls((prev) => ({ ...prev, [r._id]: e.target.value }))}
                        placeholder="Resume URL (required)"
                        className="w-full rounded-lg border px-2 py-1 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={submittingApplyId === r._id}
                          onClick={() => handleApply(r._id)}
                          className="rounded-lg bg-slate-900 px-3 py-1 text-xs text-white disabled:opacity-50"
                        >
                          {submittingApplyId === r._id ? 'Submitting…' : 'Submit'}
                        </button>
                        <button type="button" onClick={() => setApplyingId(null)} className="rounded-lg border px-3 py-1 text-xs">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setApplyingId(r._id)} className="mt-3 rounded-lg bg-slate-900 px-3 py-1 text-xs text-white">Apply</button>
                  )
                )}
              </div>
            ))}
            {!referralsLoading && referrals.length === 0 && <p className="text-sm text-slate-500">No referrals yet.</p>}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40">
          <h2 className="text-lg font-semibold">My Applications</h2>
          <div className="mt-4 space-y-3">
            {appsLoading && <p className="text-sm text-slate-500">Loading applications…</p>}
            {applications.map((a) => (
              <div key={a._id} className="rounded-xl border border-slate-100 p-4">
                <p className="font-medium">{a.referral?.title}</p>
                <p className="text-sm text-slate-500">Status: {a.status}</p>
              </div>
            ))}
            {!appsLoading && applications.length === 0 && <p className="text-sm text-slate-500">No applications yet.</p>}
          </div>
        </section>
      </div>
    </PageShell>
  );
};

export default ReferralsPage;

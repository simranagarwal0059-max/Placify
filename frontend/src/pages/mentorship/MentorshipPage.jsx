import { useState } from 'react';
import { useSelector } from 'react-redux';
import PageShell from '../../components/layout/PageShell';
import {
  useGetMentorsQuery, useGetMentorshipRequestsQuery, useCreateMentorshipRequestMutation, useUpdateMentorshipRequestMutation,
} from '../../services/api';
import { useSnackbar } from '../../hooks/useSnackbar';

const MentorshipPage = () => {
  const user = useSelector((state) => state.auth.user);
  const { data: mentorsData, isLoading: mentorsLoading, isError: mentorsError } = useGetMentorsQuery();
  const { data: requestsData, isLoading: requestsLoading, isError: requestsError } = useGetMentorshipRequestsQuery();
  const [createRequest] = useCreateMentorshipRequestMutation();
  const [updateRequest] = useUpdateMentorshipRequestMutation();
  const snackbar = useSnackbar();
  // Keyed by mentor id so typing in one card's field doesn't affect any other card.
  const [subjects, setSubjects] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  const mentors = mentorsData?.data?.mentors || [];
  const requests = requestsData?.data?.requests || [];

  const handleRequest = async (mentorUserId) => {
    const subject = (subjects[mentorUserId] || '').trim();
    if (!subject) {
      snackbar.error('Please enter a subject before sending a request.');
      return;
    }
    setSubmittingId(mentorUserId);
    try {
      await createRequest({ mentorId: mentorUserId, subject, message: 'Mentorship request' }).unwrap();
      setSubjects((prev) => ({ ...prev, [mentorUserId]: '' }));
      snackbar.success('Mentorship request sent.');
    } catch (err) {
      snackbar.error(err?.data?.message || 'Failed to send mentorship request.');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <PageShell title="Mentorship" subtitle="Book sessions, get career guidance, and mock interviews.">
      {user?.role === 'student' && (
        <section className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40">
          <h2 className="text-lg font-semibold">Available Mentors</h2>
          {mentorsError && <p className="mt-3 text-sm text-red-500">Could not load mentors. Please try again later.</p>}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {mentorsLoading && <p className="text-sm text-slate-500">Loading mentors…</p>}
            {mentors.map((m) => (
              <div key={m._id} className="rounded-xl border border-slate-100 p-4">
                <p className="font-medium">{m.user?.name}</p>
                <p className="text-sm text-slate-500">{m.company} · {m.designation}</p>
                <input
                  value={subjects[m.user?._id] || ''}
                  onChange={(e) => setSubjects((prev) => ({ ...prev, [m.user?._id]: e.target.value }))}
                  placeholder="Subject"
                  className="mt-2 w-full rounded-lg border px-2 py-1 text-sm"
                />
                <button
                  type="button"
                  disabled={submittingId === m.user?._id}
                  onClick={() => handleRequest(m.user?._id)}
                  className="mt-2 rounded-lg bg-indigo-600 px-3 py-1 text-xs text-white disabled:opacity-50"
                >
                  {submittingId === m.user?._id ? 'Sending…' : 'Request'}
                </button>
              </div>
            ))}
            {!mentorsLoading && mentors.length === 0 && <p className="text-sm text-slate-500">No mentors available yet.</p>}
          </div>
        </section>
      )}

      <section className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40">
        <h2 className="text-lg font-semibold">{user?.role === 'alumni' ? 'Mentorship Requests' : 'My Requests'}</h2>
        {requestsError && <p className="mt-3 text-sm text-red-500">Could not load requests. Please try again later.</p>}
        <div className="mt-4 space-y-3">
          {requestsLoading && <p className="text-sm text-slate-500">Loading requests…</p>}
          {requests.map((req) => (
            <div key={req._id} className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
              <div>
                <p className="font-medium">{req.subject}</p>
                <p className="text-sm text-slate-500">{req.student?.name} → {req.mentor?.name}</p>
                <p className="text-xs text-slate-400">Status: {req.status}</p>
              </div>
              {user?.role === 'alumni' && req.status === 'pending' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => updateRequest({ id: req._id, status: 'accepted' }).unwrap().catch((err) => snackbar.error(err?.data?.message || 'Failed to accept request.'))}
                    className="rounded-lg bg-green-600 px-3 py-1 text-xs text-white"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => updateRequest({ id: req._id, status: 'rejected' }).unwrap().catch((err) => snackbar.error(err?.data?.message || 'Failed to reject request.'))}
                    className="rounded-lg bg-slate-200 px-3 py-1 text-xs"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
          {!requestsLoading && requests.length === 0 && <p className="text-sm text-slate-500">No mentorship requests yet.</p>}
        </div>
      </section>
    </PageShell>
  );
};

export default MentorshipPage;

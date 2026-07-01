import { useSelector } from 'react-redux';
import PageShell from '../../components/layout/PageShell';
import {
  useGetConnectionsQuery, useGetConnectionRequestsQuery, useGetUsersQuery,
  useSendConnectionRequestMutation, useRespondConnectionMutation,
} from '../../services/api';
import { useSnackbar } from '../../hooks/useSnackbar';

const ConnectionsPage = () => {
  const currentUser = useSelector((state) => state.auth.user);
  const currentUserId = currentUser?._id || currentUser?.id;
  const snackbar = useSnackbar();
  const { data: connectionsData, refetch: refetchConnections } = useGetConnectionsQuery();
  const { data: requestsData, refetch: refetchRequests } = useGetConnectionRequestsQuery();
  const { data: usersData, refetch: refetchUsers } = useGetUsersQuery();
  const [sendRequest] = useSendConnectionRequestMutation();
  const [respond] = useRespondConnectionMutation();

  const connections = connectionsData?.data?.connections || [];
  const requests = requestsData?.data?.requests || [];
  const users = usersData?.data?.users || [];

  const refreshLists = async () => {
    await Promise.all([refetchConnections(), refetchRequests(), refetchUsers()]);
  };

  return (
    <PageShell title="Connections" subtitle="Send requests, accept invites, and manage your network.">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40">
          <h2 className="text-lg font-semibold">Pending Requests</h2>
          <div className="mt-4 space-y-3">
            {requests.map((req) => (
              <div key={req._id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
                <span className="text-sm">{req.requester?.name}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await respond({ id: req._id, status: 'accepted' }).unwrap();
                        snackbar.success('Connection accepted.');
                        await refreshLists();
                      } catch (err) {
                        snackbar.error(err?.data?.message || 'Unable to accept request.');
                      }
                    }}
                    className="rounded-lg bg-green-600 px-3 py-1 text-xs text-white"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await respond({ id: req._id, status: 'rejected' }).unwrap();
                        snackbar.success('Connection request dismissed.');
                        await refreshLists();
                      } catch (err) {
                        snackbar.error(err?.data?.message || 'Unable to reject request.');
                      }
                    }}
                    className="rounded-lg bg-slate-200 px-3 py-1 text-xs"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
            {requests.length === 0 && <p className="text-sm text-slate-500">No pending requests.</p>}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40">
          <h2 className="text-lg font-semibold">My Connections</h2>
          <div className="mt-4 space-y-2">
            {connections.map((conn) => {
              const otherUser = conn.requester?._id?.toString() === currentUserId
                ? conn.recipient
                : conn.requester;
              return <p key={conn._id} className="text-sm text-slate-600">{otherUser?.name || 'Connection'}</p>;
            })}
            {connections.length === 0 && <p className="text-sm text-slate-500">No connections yet.</p>}
          </div>
        </section>
      </div>

      <section className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40">
        <h2 className="text-lg font-semibold">Discover People</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {users.slice(0, 12).map((user) => (
            <div key={user._id || user.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
              <div>
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-slate-400">{user.role}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const recipientId = user._id || user.id;
                  if (recipientId === currentUserId) {
                    snackbar.error('Cannot connect with yourself.');
                    return;
                  }
                  try {
                    await sendRequest(recipientId).unwrap();
                    snackbar.success('Connection request sent.');
                    await refreshLists();
                  } catch (err) {
                    snackbar.error(err?.data?.message || 'Unable to send request.');
                  }
                }}
                className="rounded-lg bg-indigo-600 px-3 py-1 text-xs text-white"
              >
                Connect
              </button>
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
};

export default ConnectionsPage;

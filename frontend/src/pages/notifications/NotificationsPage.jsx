import PageShell from '../../components/layout/PageShell';
import { useGetNotificationsQuery, useMarkNotificationReadMutation, useMarkAllNotificationsReadMutation } from '../../services/api';
import { useSocket } from '../../hooks/useSocket';
import { useEffect } from 'react';

const NotificationsPage = () => {
  const { data, refetch } = useGetNotificationsQuery();
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();
  const socket = useSocket();

  const notifications = data?.data?.notifications || [];

  useEffect(() => {
    if (!socket) return undefined;
    const handler = () => refetch();
    socket.on('notification', handler);
    return () => socket.off('notification', handler);
  }, [socket, refetch]);

  return (
    <PageShell title="Notifications" subtitle="Connection requests, messages, jobs, mentorship, and events.">
      <div className="mb-4">
        <button type="button" onClick={() => markAllRead()} className="rounded-xl bg-slate-900 px-4 py-2 text-sm text-white">Mark all read</button>
      </div>
      <div className="space-y-3">
        {notifications.map((n) => (
          <article key={n._id} className={`rounded-3xl bg-white p-5 shadow-lg shadow-slate-200/40 ${!n.read ? 'border-l-4 border-indigo-500' : ''}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold">{n.title}</p>
                <p className="mt-1 text-sm text-slate-600">{n.body}</p>
                <p className="mt-2 text-xs text-slate-400">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              {!n.read && (
                <button type="button" onClick={() => markRead(n._id)} className="text-xs text-indigo-600">Mark read</button>
              )}
            </div>
          </article>
        ))}
        {notifications.length === 0 && <p className="text-sm text-slate-500">No notifications yet.</p>}
      </div>
    </PageShell>
  );
};

export default NotificationsPage;

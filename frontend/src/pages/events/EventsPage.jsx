import { useState } from 'react';
import { useSelector } from 'react-redux';
import PageShell from '../../components/layout/PageShell';
import { useGetEventsQuery, useCreateEventMutation, useRegisterEventMutation } from '../../services/api';

const EventsPage = () => {
  const user = useSelector((state) => state.auth.user);
  const { data, isLoading } = useGetEventsQuery();
  const [createEvent] = useCreateEventMutation();
  const [registerEvent] = useRegisterEventMutation();
  const [form, setForm] = useState({ title: '', description: '', location: '', eventType: 'Workshop', startAt: '' });

  const events = data?.data?.events || [];
  const canCreate = ['faculty', 'placement', 'admin', 'alumni'].includes(user?.role);

  return (
    <PageShell title="Events" subtitle="Hackathons, workshops, alumni meets, and placement drives.">
      {canCreate && (
        <form onSubmit={async (e) => { e.preventDefault(); await createEvent({ ...form, startAt: form.startAt || new Date() }); setForm({ title: '', description: '', location: '', eventType: 'Workshop', startAt: '' }); }} className="grid gap-3 rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40 lg:grid-cols-2">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Event title" className="rounded-xl border px-3 py-2 text-sm" required />
          <select value={form.eventType} onChange={(e) => setForm({ ...form, eventType: e.target.value })} className="rounded-xl border px-3 py-2 text-sm">
            <option>Workshop</option><option>Hackathon</option><option>Webinar</option><option>Alumni Meet</option><option>Placement Drive</option>
          </select>
          <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location" className="rounded-xl border px-3 py-2 text-sm" />
          <input type="datetime-local" value={form.startAt} onChange={(e) => setForm({ ...form, startAt: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="rounded-xl border px-3 py-2 text-sm lg:col-span-2" rows={2} />
          <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white lg:col-span-2">Create Event</button>
        </form>
      )}

      {isLoading && <p className="text-sm text-slate-500">Loading events...</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        {events.map((event) => (
          <article key={event._id} className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/40">
            <p className="text-xs uppercase text-indigo-500">{event.eventType}</p>
            <h2 className="mt-1 text-lg font-semibold">{event.title}</h2>
            <p className="text-sm text-slate-500">{event.location}</p>
            <p className="mt-2 text-sm text-slate-600">{event.description}</p>
            <p className="mt-2 text-xs text-slate-400">{event.startAt ? new Date(event.startAt).toLocaleString() : ''} · {event.attendeesCount} registered</p>
            <button type="button" onClick={() => registerEvent(event._id)} className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm text-white">Register</button>
          </article>
        ))}
      </div>
    </PageShell>
  );
};

export default EventsPage;

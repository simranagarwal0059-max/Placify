const AboutPage = () => (
  <main className="min-h-screen bg-[var(--bg)] p-6 text-[var(--text)]">
    <section className="mx-auto max-w-4xl space-y-6">
      <header className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
        <h1 className="text-3xl font-semibold text-[var(--heading)]">About Campus Network</h1>
        <p className="mt-4 text-[var(--muted)]">
          A private social and professional platform for universities — combining social networking,
          alumni engagement, mentorship, referrals, jobs, and events in one ecosystem.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { title: 'Students', text: 'Build profiles, join communities, find mentors, and apply for referrals.' },
          { title: 'Alumni', text: 'Stay connected, share jobs, mentor students, and attend university events.' },
          { title: 'Faculty', text: 'Publish announcements, manage communities, and engage students.' },
          { title: 'Placement', text: 'Publish opportunities, manage alumni outreach, and track engagement.' },
        ].map((item) => (
          <article key={item.title} className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
            <h2 className="text-lg font-semibold text-[var(--heading)]">{item.title}</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  </main>
);

export default AboutPage;

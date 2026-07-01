const ContactPage = () => (
  <main className="min-h-screen bg-[var(--bg)] p-6 text-[var(--text)]">
    <section className="mx-auto max-w-3xl rounded-3xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
      <h1 className="text-3xl font-semibold text-[var(--heading)]">Contact Us</h1>
      <p className="mt-4 text-[var(--muted)]">
        Reach the university placement cell or platform administrators for support.
      </p>
      <div className="mt-8 space-y-4 text-sm text-[var(--muted)]">
        <p><strong>Email:</strong> placement@university.edu</p>
        <p><strong>Office:</strong> Placement & Career Services, Main Campus</p>
        <p><strong>Hours:</strong> Mon–Fri, 9:00 AM – 5:00 PM</p>
      </div>
    </section>
  </main>
);

export default ContactPage;

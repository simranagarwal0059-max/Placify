const PageShell = ({ title, subtitle, children }) => (
  <div className="p-6 text-[var(--text)]">
    <section className="mx-auto max-w-7xl space-y-6">
      <header className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
        <h1 className="text-3xl font-semibold text-[var(--heading)]">{title}</h1>
        {subtitle && <p className="mt-2 text-[var(--muted)]">{subtitle}</p>}
      </header>
      {children}
    </section>
  </div>
);

export default PageShell;

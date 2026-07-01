const HomePage = () => (
  <main className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800 text-white">
    <section className="mx-auto max-w-6xl px-6 py-20">
      <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-indigo-300">Campus Network</p>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
            Build your campus community, career network, and alumni legacy.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-slate-200">
            Connect with peers, mentors, alumni, and employers through a modern university ecosystem designed for students, faculty, alumni, and placement teams.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <a href="/register" className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-400">
              Get Started
            </a>
            <a href="/login" className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20">
              Login
            </a>
          </div>
          <div className="mt-6 flex gap-6 text-sm text-slate-300">
            <a href="/about" className="hover:text-white">About</a>
            <a href="/contact" className="hover:text-white">Contact</a>
          </div>
        </div>
        <div className="rounded-3xl bg-slate-950/70 p-8 shadow-2xl shadow-black/20">
          <div className="grid gap-4 rounded-3xl border border-white/10 p-6">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-3xl bg-indigo-500/20" />
              <div>
                <h2 className="text-xl font-semibold">University Ecosystem</h2>
                <p className="text-sm text-slate-400">Social feed, jobs, mentorship, events, and alumni engagement in one place.</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-slate-900/80 p-5">
                <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-300">Students</h3>
                <p className="mt-3 text-sm text-slate-400">Build profiles, apply for referrals, join communities, and connect with mentors.</p>
              </div>
              <div className="rounded-3xl bg-slate-900/80 p-5">
                <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-300">Alumni</h3>
                <p className="mt-3 text-sm text-slate-400">Share job leads, mentor students, and stay connected with campus life.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
);

export default HomePage;

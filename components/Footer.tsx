'use client';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="contact" className="relative overflow-hidden border-t border-white/10 bg-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.03)_1px,transparent_0)] bg-[size:24px_24px] opacity-30" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600">
                <span className="text-xl font-black text-white">C</span>
              </div>
              <span className="text-xl font-semibold text-white">CodeSync</span>
            </div>
            <p className="max-w-xl text-sm leading-6 text-slate-400">
              Real-time collaboration for rooms, interviews, demos, and fast coding sessions.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-slate-300 backdrop-blur">
            © {currentYear} CodeSync. Built for developers.
          </div>
        </div>
      </div>
    </footer>
  );
}

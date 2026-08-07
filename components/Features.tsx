'use client';

export default function Features() {
  const features = [
    {
      icon: '⚡',
      title: 'Real-Time Collaboration',
      description:
        'Code together with instant synchronization so every change feels live and intentional.',
      color: 'from-cyan-500 to-blue-500',
    },
    {
      icon: '🔒',
      title: 'Secure & Private',
      description: 'Keep sessions controlled and private while you collaborate in shared rooms.',
      color: 'from-emerald-500 to-green-500',
    },
    {
      icon: '💬',
      title: 'Built-in Chat',
      description: 'Discuss ideas and coordinate right beside the code without switching tools.',
      color: 'from-fuchsia-500 to-pink-500',
    },
    {
      icon: '📱',
      title: 'Responsive Layout',
      description: 'A layout that feels polished on desktop, tablet, and mobile alike.',
      color: 'from-orange-500 to-amber-500',
    },
    {
      icon: '🚀',
      title: 'Fast Execution',
      description: 'Run snippets quickly with a lightweight execution flow that feels responsive.',
      color: 'from-indigo-500 to-violet-500',
    },
    {
      icon: '🎯',
      title: 'Simple Room Flow',
      description: 'Create or join a room in seconds with a clean, low-friction experience.',
      color: 'from-teal-500 to-cyan-500',
    },
  ];

  return (
    <section id="features" className="relative overflow-hidden bg-slate-950 py-24">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.03)_1px,transparent_0)] bg-[size:24px_24px] opacity-30" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <div className="mb-4 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 backdrop-blur">
            Built for demos, interviews, and real collaboration
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Powerful features, presented cleanly
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-300 sm:text-lg">
            Everything here is tuned to make the product feel polished rather than busy.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-7 shadow-2xl shadow-black/20 backdrop-blur transition-transform duration-300 hover:-translate-y-1"
            >
              <div className={`mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.color} text-2xl shadow-lg`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">{feature.description}</p>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/0 via-white/0 to-white/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

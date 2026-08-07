'use client';

export default function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Create or Join',
      description: 'Start a fresh room or jump into an existing room using its ID.',
      icon: '🚪',
      color: 'from-cyan-500 to-blue-500',
    },
    {
      number: '02',
      title: 'Invite Your Team',
      description: 'Share the room ID so everyone can collaborate from the same space.',
      icon: '👥',
      color: 'from-fuchsia-500 to-pink-500',
    },
    {
      number: '03',
      title: 'Code Live',
      description: 'Edit together, chat on the side, and run code when you need to test ideas.',
      icon: '💻',
      color: 'from-emerald-500 to-green-500',
    },
    {
      number: '04',
      title: 'Inspect Output',
      description: 'Use the built-in console to inspect results and iterate quickly.',
      icon: '📊',
      color: 'from-orange-500 to-amber-500',
    },
  ];

  return (
    <section id="how-it-works" className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-24">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.03)_1px,transparent_0)] bg-[size:24px_24px] opacity-30" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            How CodeSync works
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-300 sm:text-lg">
            A simple workflow that keeps the focus on collaboration instead of setup.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div key={step.title} className="relative">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-7 shadow-2xl shadow-black/20 backdrop-blur">
                <div className="mb-5 flex items-center justify-between">
                  <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${step.color} text-xl`}>
                    {step.icon}
                  </div>
                  <span className="text-sm font-semibold tracking-[0.3em] text-white/30">{step.number}</span>
                </div>
                <h3 className="text-xl font-semibold text-white">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">{step.description}</p>
              </div>
              {index < steps.length - 1 && (
                <div className="absolute right-[-18px] top-1/2 hidden h-px w-9 -translate-y-1/2 bg-gradient-to-r from-cyan-400 to-fuchsia-500 lg:block" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

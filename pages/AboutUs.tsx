'use client';

import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white flex flex-col">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center flex-1 px-6 py-20 text-center">
        <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          About CodeSync
        </h1>
        <p className="max-w-2xl text-lg text-gray-300 mb-8">
          CodeSync is a real-time collaborative code editor built to make pair programming, team coding, and remote
          interviews seamless. Inspired by VS Code and Google Docs, it enables developers to work together from
          anywhere, in real-time.
        </p>
        <Link
          href="/"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-lg font-medium transition-colors"
        >
          Back to Home
        </Link>
      </section>

      {/* Mission Section */}
      <section className="bg-white/5 py-16 px-8">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-3xl font-semibold mb-4">Our Mission</h2>
            <p className="text-gray-300 leading-relaxed">
              Our mission is to empower developers, students, and teams to collaborate on code in the most effective and
              interactive way. Whether it’s hackathons, coding interviews, or remote pair programming, CodeSync bridges
              the gap between talent and collaboration.
            </p>
          </div>
          <div className="rounded-xl overflow-hidden shadow-lg">
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c"
              alt="Team coding together"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Features Highlight */}
      <section className="py-16 px-8">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-semibold mb-10">Why Choose CodeSync?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 bg-white/10 rounded-2xl shadow-md hover:shadow-xl transition">
              <h3 className="text-xl font-bold mb-2">Real-Time Editing</h3>
              <p className="text-gray-300">See every keystroke instantly with collaborative cursors and live updates.</p>
            </div>
            <div className="p-6 bg-white/10 rounded-2xl shadow-md hover:shadow-xl transition">
              <h3 className="text-xl font-bold mb-2">Built for Teams</h3>
              <p className="text-gray-300">Perfect for interviews, pair programming, and team collaboration.</p>
            </div>
            <div className="p-6 bg-white/10 rounded-2xl shadow-md hover:shadow-xl transition">
              <h3 className="text-xl font-bold mb-2">Modern Tech Stack</h3>
              <p className="text-gray-300">Powered by Next.js, Socket.io, and MongoDB for speed, scale, and reliability.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/30 py-6 text-center text-gray-400 text-sm">
        © {new Date().getFullYear()} CodeSync. Built with ❤️ for developers.
      </footer>
    </div>
  );
}

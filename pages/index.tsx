// pages/index.tsx
import { useState } from 'react';
import Head from 'next/head';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Features from '@/components/Features';
import HowItWorks from '@/components/HowItWorks';
import Footer from '@/components/Footer';

export default function Home() {
  const [username, setUsername] = useState<string | null>(null);

  return (
    <>
      <Head>
        <title>CodeSync - Real-Time Code Collaboration Platform</title>
        <meta name="description" content="Transform your coding experience with real-time collaboration. Code together, build faster, learn better with CodeSync." />
        <meta name="keywords" content="code collaboration, real-time coding, pair programming, code editor, team coding" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        
        {/* Open Graph */}
        <meta property="og:title" content="CodeSync - Real-Time Code Collaboration" />
        <meta property="og:description" content="Transform your coding experience with real-time collaboration. Code together, build faster, learn better." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://codesync.com" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="CodeSync - Real-Time Code Collaboration" />
        <meta name="twitter:description" content="Transform your coding experience with real-time collaboration. Code together, build faster, learn better." />
      </Head>

      <div className="min-h-screen bg-gray-900">
        {/* Navigation */}
        <Navbar username={username} onUserSet={setUsername} />
        
        {/* Hero Section */}
        <Hero username={username} />
        
        {/* Features Section */}
        <Features />
        
        {/* How It Works Section */}
        <HowItWorks />
        

   
        {/* Footer */}
        <Footer />
      </div>
    </>
  );
}

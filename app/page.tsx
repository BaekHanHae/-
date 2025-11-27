import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Keyboard, Zap, Trophy } from "lucide-react";

import { auth } from "@/auth";
// ... imports

export default async function Home() {
  const session = await auth();

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden">
      {/* Hero Section */}
      <div className="relative">
        {/* ... background effects ... */}

        <div className="container mx-auto px-4 pt-8 flex justify-end">
          {session?.user ? (
            <div className="flex items-center gap-4">
              <span className="text-slate-400">Hello, <span className="text-white font-bold">{session.user.name}</span></span>
              <Link href="/dashboard">
                <Button variant="outline" className="border-slate-700 hover:bg-slate-800">Dashboard</Button>
              </Link>
            </div>
          ) : (
            <Link href="/login">
              <Button variant="ghost" className="text-slate-400 hover:text-white">Sign In</Button>
            </Link>
          )}
        </div>

        <div className="container mx-auto px-4 pt-20 pb-20 relative z-10">
          {/* ... rest of hero content ... */}
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700 text-indigo-400 mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
              New: Custom Practice Sets
            </div>

            <h1 className="text-6xl md:text-7xl font-bold mb-8 tracking-tight leading-tight">
              Master Japanese <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-pink-400">
                Typing Skills
              </span>
            </h1>

            <p className="text-xl text-slate-400 mb-12 leading-relaxed">
              The most elegant way to practice Japanese input. Track your progress,
              compete with yourself, and master the keyboard.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/practice">
                <Button size="lg" className="text-lg px-8 py-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/25">
                  Start Practicing <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline" className="text-lg px-8 py-6 rounded-xl border-slate-700 hover:bg-slate-800 text-slate-300">
                  View Progress
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="container mx-auto px-4 py-24">
        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<Keyboard className="w-8 h-8 text-indigo-400" />}
            title="Smart Input"
            description="Intelligent Romaji to Kana conversion logic designed for learners."
          />
          <FeatureCard
            icon={<Zap className="w-8 h-8 text-pink-400" />}
            title="Real-time Stats"
            description="Track your WPM, accuracy, and consistency in real-time."
          />
          <FeatureCard
            icon={<Trophy className="w-8 h-8 text-amber-400" />}
            title="Progress Tracking"
            description="Save your scores and watch your improvement over time."
          />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-colors">
      <div className="mb-6 p-4 rounded-xl bg-slate-800/50 w-fit">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
      <p className="text-slate-400 leading-relaxed">
        {description}
      </p>
    </div>
  );
}

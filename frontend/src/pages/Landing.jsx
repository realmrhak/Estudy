import { Link } from 'react-router-dom';
import { Brain, Users, BarChart3, Trophy } from 'lucide-react';
import Logo from '../components/Logo';
import { prefetchRoute } from '../lib/routePrefetch';

const FEATURES = [
  {
    icon: <Brain size={20} strokeWidth={2} />,
    title: 'Adaptive Difficulty',
    text: 'Questions intelligently adjust to your skill level in real-time.',
  },
  {
    icon: <Users size={20} strokeWidth={2} />,
    title: 'Real-time Multiplayer',
    text: 'Challenge friends in live competitive matches.',
  },
  {
    icon: <BarChart3 size={20} strokeWidth={2} />,
    title: 'Deep Analytics',
    text: 'Track progress, strengths and weaknesses with rich insights.',
  },
  {
    icon: <Trophy size={20} strokeWidth={2} />,
    title: 'Global Leaderboards',
    text: 'Compete weekly, monthly, or all-time across categories.',
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-canvas animate-fade-in">
      <header className="bg-white/90 backdrop-blur border-b border-black/5 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <Logo />
          <nav className="flex items-center gap-2 shrink-0" aria-label="Primary">
            <Link to="/login" className="btn-ghost">Login</Link>
            <Link to="/register" className="btn-primary">Get started</Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div className="anim-in">
            <span className="chip bg-primary-light text-primary-dark mb-5">Smart Adaptive Quiz Platform</span>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-[1.05] tracking-tight">
              Learn faster with quizzes that <span className="text-primary">adapt</span> to you
            </h1>
            <p className="text-ink-muted mt-5 text-base leading-relaxed max-w-md">
              Estudy combines adaptive difficulty, real-time multiplayer competition,
              and personalized analytics to make studying effective and addictive.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-7">
              <Link
                to="/register"
                className="btn-primary"
                onMouseEnter={() => prefetchRoute('quizSetup')}
                onFocus={() => prefetchRoute('quizSetup')}
                onTouchStart={() => prefetchRoute('quizSetup')}
              >
                Start Learning Free
              </Link>
              <Link to="/login" className="btn-ghost">I already have an account</Link>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-4 max-w-md stagger">
              {[
                ['10K+', 'Questions'],
                ['6', 'Categories'],
                ['Live', 'Multiplayer'],
              ].map(([v, l]) => (
                <div key={l} className="card p-3 text-center">
                  <div className="font-display font-extrabold text-xl text-primary-dark">{v}</div>
                  <div className="text-[11px] text-ink-subtle mt-1 uppercase tracking-wider">{l}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative anim-in">
            <div className="card p-5 sm:p-7 hover:-translate-y-[2px] transition-transform duration-300">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-[11px] uppercase tracking-[1.4px] text-ink-subtle">Question 4 of 10</div>
                  <div className="font-display font-bold text-lg mt-1">Science · Medium</div>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-primary grid place-items-center font-display font-extrabold text-primary text-sm">
                  18s
                </div>
              </div>
              <div className="font-display font-bold text-[18px] leading-snug mb-4">
                Which planet is known as the Red Planet?
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  ['A', 'Venus'],
                  ['B', 'Mars'],
                  ['C', 'Jupiter'],
                  ['D', 'Mercury'],
                ].map(([k, v], i) => (
                  <div
                    key={k}
                    className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border transition ${
                      i === 1
                        ? 'border-primary bg-primary-light'
                        : 'border-black/10 bg-white hover:border-accent/40'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-md grid place-items-center text-[11px] font-display font-bold ${
                        i === 1 ? 'bg-primary text-white' : 'bg-canvas text-ink-muted'
                      }`}
                    >
                      {k}
                    </span>
                    <span className="text-sm font-medium">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between text-[12px] text-ink-muted">
                <span>Score</span>
                <span className="font-display font-extrabold text-primary-dark text-base">540</span>
              </div>
            </div>
            <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-primary/10 -z-10" />
            <div className="absolute -bottom-8 -left-6 w-40 h-40 rounded-full bg-accent/10 -z-10" />
          </div>
        </div>
      </section>

      <section className="bg-white border-y border-black/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="text-center mb-10">
            <div className="text-[11px] uppercase tracking-[1.4px] text-ink-subtle mb-2">Why Estudy</div>
            <h2 className="font-display font-extrabold text-3xl">Smarter quizzes, sharper minds</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger">
            {FEATURES.map((f) => (
              <div key={f.title} className="card-hover p-5">
                <div
                  className="w-10 h-10 rounded-xl grid place-items-center text-white mb-3"
                  style={{ backgroundImage: 'linear-gradient(135deg,#6366F1,#8B5CF6)' }}
                >
                  {f.icon}
                </div>
                <div className="font-display font-bold mb-1">{f.title}</div>
                <div className="text-[13px] text-ink-muted leading-relaxed">{f.text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div
          className="card p-8 md:p-10 text-white relative overflow-hidden anim-in"
          style={{ backgroundImage: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #BE185D 100%)' }}
        >
          <div className="absolute -top-8 -right-8 w-48 h-48 rounded-full bg-white/10 animate-pulse-soft" />
          <div className="absolute -bottom-10 right-20 w-32 h-32 rounded-full bg-white/10 animate-pulse-soft" />
          <div className="relative z-10 max-w-xl">
            <h2 className="font-display font-extrabold text-3xl leading-tight">
              Ready to put your knowledge to the test?
            </h2>
            <p className="text-white/80 mt-3">
              Join Estudy today — no credit card, no clutter, just smart learning.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary">Create Account</Link>
              <Link to="/login" className="btn bg-white/10 hover:bg-white/20 text-white">Sign in</Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="text-center py-8 text-[12px] text-ink-subtle">
        © {new Date().getFullYear()} Estudy · Final Year Project · GCUF
      </footer>
    </div>
  );
}

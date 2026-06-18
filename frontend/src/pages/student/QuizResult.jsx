import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Topbar from '../../components/Topbar';
import { quizApi } from '../../api/quiz';

const DIFF_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

export default function QuizResult() {
  const { attemptId } = useParams();
  const loc = useLocation();
  const [data, setData] = useState({ summary: loc.state?.summary || null, attempt: null });

  useEffect(() => {
    if (data.summary && data.attempt) return;
    quizApi.getAttempt(attemptId).then((r) => setData(r));
  }, [attemptId]);

  const s = data.summary;
  if (!s) {
    return <div className="p-7 text-ink-muted">Loading result…</div>;
  }

  const grade =
    s.accuracy >= 85
      ? { label: 'Excellent', color: 'primary', emoji: '🏆' }
      : s.accuracy >= 65
      ? { label: 'Great', color: 'accent', emoji: '🎯' }
      : s.accuracy >= 40
      ? { label: 'Good', color: 'amber', emoji: '👍' }
      : { label: 'Keep going', color: 'coral', emoji: '💪' };

  return (
    <>
      <Topbar
        title="Quiz Complete"
        subtitle="Here's how you performed — keep that streak alive!"
        right={
          <div className="flex gap-2">
            <Link to="/app/quiz" className="btn-ghost">Try Again</Link>
            <Link to="/app/dashboard" className="btn-primary">Dashboard</Link>
          </div>
        }
      />
      <div className="p-7 flex-1">
        <div className="card p-8 mb-6 relative overflow-hidden">
          <div
            className={`absolute -top-12 -right-12 w-48 h-48 rounded-full ${
              grade.color === 'primary' ? 'bg-primary/15' : grade.color === 'accent' ? 'bg-accent/15' : grade.color === 'amber' ? 'bg-amber/20' : 'bg-coral/15'
            }`}
          />
          <div className="relative">
            <div className="text-5xl mb-3">{grade.emoji}</div>
            <h2 className="font-display font-extrabold text-3xl">{grade.label}!</h2>
            <p className="text-ink-muted mt-2">
              You scored <strong className="text-ink">{s.score}</strong> points with{' '}
              <strong className="text-ink">{s.accuracy}%</strong> accuracy.
            </p>
            <div className="grid sm:grid-cols-4 gap-4 mt-7">
              <Stat label="Score" value={s.score} color="text-primary-dark" />
              <Stat label="Correct" value={`${s.correctCount}/${s.total}`} color="text-accent" />
              <Stat label="Skipped" value={s.skippedCount} color="text-amber-dark" />
              <Stat label="Time" value={`${s.totalTimeSec}s`} color="text-coral-dark" />
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div className="card p-6">
            <h3 className="font-display font-bold text-[15px] mb-4">Difficulty breakdown</h3>
            <div className="space-y-3">
              {Object.keys(s.byDifficulty || {}).length === 0 && (
                <div className="text-[13px] text-ink-muted">No data</div>
              )}
              {Object.entries(s.byDifficulty || {}).map(([diff, info]) => {
                const acc = info.total ? Math.round((info.correct / info.total) * 100) : 0;
                return (
                  <div key={diff}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`chip-${diff}`}>{DIFF_LABEL[diff] || diff}</span>
                      <span className="text-[12.5px] text-ink-muted">
                        {info.correct}/{info.total} ({acc}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-canvas overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${acc}%`,
                          background:
                            diff === 'easy' ? '#6366F1' : diff === 'medium' ? '#F59E0B' : '#EC4899',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-display font-bold text-[15px] mb-3">Insights</h3>
            <ul className="space-y-2.5 text-[13.5px] text-ink-muted">
              <li>
                Final difficulty level reached:{' '}
                <strong className="text-ink">{s.finalLevel?.toFixed(1) ?? '0'}/2</strong>
              </li>
              <li>
                {s.flagged
                  ? '⚠ Multiple focus losses detected — score may be reviewed.'
                  : '✓ Clean session, no anti-cheat flags raised.'}
              </li>
              <li>
                {s.accuracy >= 80
                  ? 'Try a harder run on the same category to push your level.'
                  : s.accuracy >= 50
                  ? 'Solid attempt — review wrong answers and run again.'
                  : 'Brush up on the basics, then re-take in adaptive mode.'}
              </li>
            </ul>
            <div className="flex flex-wrap gap-2 mt-5">
              <Link to="/app/quiz" className="btn-primary">Take another</Link>
              <Link to="/app/leaderboard" className="btn-ghost">Leaderboard</Link>
              <Link to="/app/analytics" className="btn-ghost">View analytics</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Stat({ label, value, color }) {
  return (
    <div className="border border-black/5 rounded-xl p-4 bg-white">
      <div className="text-[11px] uppercase tracking-wider text-ink-subtle">{label}</div>
      <div className={`font-display font-extrabold text-2xl ${color}`}>{value}</div>
    </div>
  );
}

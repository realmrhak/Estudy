import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Dumbbell, Eye, Swords } from 'lucide-react';
import Topbar from '../../components/Topbar';
import StatCard from '../../components/StatCard';
import Empty from '../../components/Empty';
import Avatar from '../../components/Avatar';
import IconBadge from '../../components/IconBadge';
import { StatsSkeleton, Skeleton } from '../../components/Skeleton';
import { analyticsApi, quizApi, leaderboardApi } from '../../api/quiz';
import { useAuth } from '../../context/AuthContext';
import { prefetchRoute } from '../../lib/routePrefetch';
import { apiError } from '../../api/client';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [board, setBoard] = useState([]);
  const [cats, setCats] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    Promise.all([
      analyticsApi.me(),
      quizApi.myHistory(),
      leaderboardApi.global('weekly'),
      quizApi.categories(),
    ])
      .then(([a, h, lb, c]) => {
        if (!alive) return;
        setData(a);
        setHistory(h.attempts || []);
        setBoard(lb.leaderboard || []);
        setCats(c.categories || []);
      })
      .catch((err) => {
        if (!alive) return;
        setError(apiError(err, 'Could not load dashboard'));
        toast.error(apiError(err, 'Could not load dashboard'));
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <Topbar
        title={`Welcome, ${user?.name?.split(' ')[0] || 'there'} 👋`}
        subtitle="Here's a snapshot of your learning journey."
        right={
          <Link
            to="/app/quiz"
            className="btn-primary"
            onMouseEnter={() => prefetchRoute('quizSetup')}
            onFocus={() => prefetchRoute('quizSetup')}
            onTouchStart={() => prefetchRoute('quizSetup')}
          >
            Start Quiz
          </Link>
        }
      />
      <div className="p-4 sm:p-7 flex-1 space-y-5">
        {error ? (
          <Empty
            title="Couldn't load your dashboard"
            subtitle={error}
            action={
              <button onClick={() => window.location.reload()} className="btn-primary">
                Retry
              </button>
            }
          />
        ) : !data ? (
          <StatsSkeleton />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 stagger">
            <StatCard
              label="Total Quizzes"
              value={data?.summary?.totalQuizzes ?? 0}
              sub="completed"
              color="green"
              icon={<IconBadge name="quiz" color="#6366F1" />}
            />
            <StatCard
              label="Total Points"
              value={data?.summary?.points ?? 0}
              sub={`Avg ${data?.summary?.avgScore ?? 0}/quiz`}
              color="purple"
              icon={<IconBadge name="points" color="#8B5CF6" />}
            />
            <StatCard
              label="Accuracy"
              value={`${data?.summary?.accuracy ?? 0}%`}
              sub="across all attempts"
              color="amber"
              icon={<IconBadge name="accuracy" color="#F59E0B" />}
            />
            <StatCard
              label="Streak"
              value={`${data?.summary?.streak ?? 0}🔥`}
              sub="successful runs"
              color="coral"
              icon={<IconBadge name="streak" color="#EC4899" />}
            />
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-5">
          <div className="card p-4 sm:p-5 lg:col-span-2 anim-in">
            <div className="flex items-center justify-between mb-4 gap-3">
              <h3 className="font-display font-bold text-[15px]">Recommended quizzes</h3>
              <Link
                to="/app/quiz"
                className="text-[12px] text-primary font-semibold hover:underline"
                onMouseEnter={() => prefetchRoute('quizSetup')}
                onFocus={() => prefetchRoute('quizSetup')}
                onTouchStart={() => prefetchRoute('quizSetup')}
              >
                All categories →
              </Link>
            </div>
            {!cats.length ? (
              <div className="grid sm:grid-cols-2 gap-3">
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3 stagger">
                {cats.slice(0, 4).map((c) => (
                  <Link
                    key={c._id}
                    to={`/app/quiz?cat=${c._id}`}
                    className="card-hover border border-black/5 p-4 group"
                    onMouseEnter={() => prefetchRoute('quizSetup')}
                    onFocus={() => prefetchRoute('quizSetup')}
                    onTouchStart={() => prefetchRoute('quizSetup')}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-10 h-10 rounded-xl grid place-items-center text-white font-display font-bold"
                        style={{ background: c.color || '#6366F1' }}
                      >
                        {c.icon || c.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-display font-bold truncate">{c.name}</div>
                        <div className="text-[11.5px] text-ink-muted">{c.questionCount} questions</div>
                      </div>
                    </div>
                    <div className="text-[12px] text-ink-muted line-clamp-2">{c.description}</div>
                    <div className="mt-3 text-[11px] text-primary font-semibold tracking-wide uppercase">
                      Start adaptive →
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="card p-4 sm:p-5 anim-in">
            <div className="flex items-center justify-between mb-4 gap-3">
              <h3 className="font-display font-bold text-[15px]">Weekly leaderboard</h3>
              <Link
                to="/app/leaderboard"
                className="text-[12px] text-primary font-semibold hover:underline"
                onMouseEnter={() => prefetchRoute('leaderboard')}
                onFocus={() => prefetchRoute('leaderboard')}
                onTouchStart={() => prefetchRoute('leaderboard')}
              >
                See all →
              </Link>
            </div>
            {board.length === 0 ? (
              <Empty title="No rankings yet" subtitle="Take a quiz to appear here." />
            ) : (
              <div className="space-y-2.5 stagger">
                {board.slice(0, 6).map((row) => (
                  <div key={row._id} className="flex items-center gap-3">
                    <div
                      className={`w-6 text-center font-display font-bold text-[13px] ${
                        row.rank === 1
                          ? 'text-amber-dark'
                          : row.rank === 2
                          ? 'text-ink-muted'
                          : row.rank === 3
                          ? 'text-coral-dark'
                          : 'text-ink-subtle'
                      }`}
                    >
                      {row.rank}
                    </div>
                    <Avatar name={row.name} color={row.avatarColor} size={28} />
                    <div className="flex-1 min-w-0 text-[13px] font-medium truncate">{row.name}</div>
                    <div className="font-display font-bold text-primary-dark text-[13px]">{row.points}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-5 mt-1">
          <div className="card p-4 sm:p-5 anim-in">
            <div className="flex items-center justify-between mb-4 gap-3">
              <h3 className="font-display font-bold text-[15px]">Recent activity</h3>
              <Link
                to="/app/history"
                className="text-[12px] text-primary font-semibold hover:underline"
                onMouseEnter={() => prefetchRoute('history')}
                onFocus={() => prefetchRoute('history')}
                onTouchStart={() => prefetchRoute('history')}
              >
                View all →
              </Link>
            </div>
            {history.length === 0 ? (
              <Empty
                title="No quizzes yet"
                subtitle="Run your first quiz to start tracking."
                action={
                  <Link to="/app/quiz" className="btn-primary">
                    Take a quiz
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-black/5">
                {history.slice(0, 5).map((a) => (
                  <div key={a._id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-display font-semibold text-[13.5px] truncate">{a.categoryName}</div>
                      <div className="text-[11.5px] text-ink-muted">
                        {new Date(a.finishedAt).toLocaleString()} · {a.correctCount}/{a.plannedLength} correct
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-display font-extrabold text-primary-dark">{a.score}</div>
                      <div className="text-[11px] text-ink-subtle uppercase tracking-wider">pts</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-4 sm:p-5 anim-in">
            <h3 className="font-display font-bold text-[15px] mb-4">Smart recommendations</h3>
            {(data?.recommendations || []).length === 0 ? (
              <Empty title="Nothing yet" subtitle="Recommendations appear after you play." />
            ) : (
              <div className="space-y-3 stagger">
                {data.recommendations.map((r, i) => {
                  const RecIcon = r.type === 'practice' ? Dumbbell : r.type === 'focus' ? Eye : Swords;
                  return (
                    <div key={i} className="border border-black/5 rounded-xl p-4 flex items-start gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg grid place-items-center text-white shrink-0 ${
                          r.type === 'practice'
                            ? 'bg-amber'
                            : r.type === 'focus'
                            ? 'bg-coral'
                            : 'bg-accent'
                        }`}
                      >
                        <RecIcon size={16} strokeWidth={2.2} />
                      </div>
                      <div className="flex-1">
                        <div className="font-display font-bold text-[13.5px]">{r.title}</div>
                        <div className="text-[12.5px] text-ink-muted mt-1">{r.detail}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

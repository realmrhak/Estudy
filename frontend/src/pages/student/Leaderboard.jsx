import { useEffect, useState } from 'react';
import Topbar from '../../components/Topbar';
import Avatar from '../../components/Avatar';
import Empty from '../../components/Empty';
import { leaderboardApi, quizApi } from '../../api/quiz';
import { useAuth } from '../../context/AuthContext';

const TABS = [
  { id: 'all', label: 'All-time' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState('all');
  const [rows, setRows] = useState([]);
  const [cats, setCats] = useState([]);
  const [scope, setScope] = useState('global');
  const [activeCat, setActiveCat] = useState(null);

  useEffect(() => {
    quizApi.categories().then((r) => setCats(r.categories));
  }, []);

  useEffect(() => {
    if (scope === 'global') {
      leaderboardApi.global(period).then((r) => setRows(r.leaderboard));
    } else if (scope === 'category' && activeCat) {
      leaderboardApi.byCategory(activeCat).then((r) => setRows(r.leaderboard));
    }
  }, [scope, period, activeCat]);

  const myRow = rows.find((r) => r._id === user?._id);

  return (
    <>
      <Topbar title="Leaderboard" subtitle="See how you stack up against the community." />
      <div className="p-4 sm:p-7 flex-1">
        <div className="card p-5 mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex bg-canvas rounded-xl p-1 w-full sm:w-auto">
            {[
              { id: 'global', label: 'Global' },
              { id: 'category', label: 'By Category' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setScope(t.id);
                  if (t.id === 'category' && cats[0] && !activeCat) setActiveCat(cats[0]._id);
                }}
                className={`px-4 py-1.5 rounded-lg text-[13px] font-semibold transition ${
                  scope === t.id ? 'bg-white shadow-soft' : 'text-ink-muted'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {scope === 'global' && (
            <div className="flex bg-canvas rounded-xl p-1 w-full sm:w-auto">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setPeriod(t.id)}
                  className={`px-4 py-1.5 rounded-lg text-[13px] font-semibold transition ${
                    period === t.id ? 'bg-white shadow-soft' : 'text-ink-muted'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
          {scope === 'category' && (
            <div className="flex flex-wrap gap-2">
              {cats.map((c) => (
                <button
                  key={c._id}
                  onClick={() => setActiveCat(c._id)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold ${
                    activeCat === c._id ? 'bg-primary text-white' : 'bg-canvas text-ink-muted'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {myRow && (
          <div className="card p-4 mb-5 border-2 border-primary bg-primary-light/30 anim-in">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="font-display font-extrabold text-2xl text-primary-dark w-8 text-center">
                #{myRow.rank}
              </div>
              <Avatar name={myRow.name} color={myRow.avatarColor} size={42} />
              <div className="flex-1">
                <div className="font-display font-bold">{myRow.name} <span className="chip bg-primary text-white ml-2">YOU</span></div>
                <div className="text-[12px] text-ink-muted">{myRow.quizzes} quizzes · {myRow.accuracy ?? 0}% accuracy</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-display font-extrabold text-xl text-primary-dark">{myRow.points}</div>
                <div className="text-[10px] uppercase tracking-wider text-ink-subtle">points</div>
              </div>
            </div>
          </div>
        )}

        <div className="card p-2">
          {rows.length === 0 ? (
            <Empty title="No rankings yet" subtitle="Be the first to take a quiz here." />
          ) : (
            <div className="divide-y divide-black/5">
              {rows.map((row) => (
                <div
                  key={row._id}
                  className={`flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-3 ${
                    row._id === user?._id ? 'bg-primary-light/40 rounded-xl' : ''
                  }`}
                >
                  <div
                    className={`w-7 text-center font-display font-extrabold ${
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
                  <Avatar name={row.name} color={row.avatarColor} size={36} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{row.name}</div>
                    <div className="text-[11.5px] text-ink-muted">
                      {row.quizzes} quizzes{row.accuracy != null && ` · ${row.accuracy}% accuracy`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display font-bold text-primary-dark">{row.points}</div>
                    <div className="text-[10px] uppercase text-ink-subtle">points</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

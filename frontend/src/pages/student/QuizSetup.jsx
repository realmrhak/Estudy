import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Topbar from '../../components/Topbar';
import { quizApi } from '../../api/quiz';
import { apiError } from '../../api/client';

export default function QuizSetup() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [cats, setCats] = useState([]);
  const [selected, setSelected] = useState(params.get('cat') || '');
  const [mode, setMode] = useState('adaptive');
  const [difficulty, setDifficulty] = useState('medium');
  const [length, setLength] = useState(10);
  const [time, setTime] = useState(30);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    quizApi.categories().then((r) => {
      setCats(r.categories);
      if (!selected && r.categories[0]) setSelected(r.categories[0]._id);
    });
  }, []);

  const start = async () => {
    if (!selected) return toast.error('Pick a category to begin');
    setBusy(true);
    try {
      const payload = {
        categoryId: selected,
        length,
        mode,
        timePerQuestionSec: time,
      };
      if (mode === 'fixed') payload.difficulty = difficulty;
      const data = await quizApi.start(payload);
      nav(`/app/quiz/play/${data.attempt._id}`, {
        state: { question: data.question, attempt: data.attempt },
      });
    } catch (err) {
      toast.error(apiError(err, 'Could not start quiz'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Topbar
        title="Take a Quiz"
        subtitle="Pick a category and configure your run. Adaptive mode adjusts to you."
      />
      <div className="p-4 sm:p-7 flex-1 space-y-5">
        <div className="card p-4 sm:p-6">
          <h3 className="font-display font-bold text-[15px] mb-4">1. Choose category</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {cats.map((c) => (
              <button
                key={c._id}
                onClick={() => setSelected(c._id)}
                className={`text-left border rounded-xl p-4 transition hover:-translate-y-[1px] ${
                  selected === c._id
                    ? 'border-primary bg-primary-light/40 ring-2 ring-primary/40'
                    : 'border-black/5 hover:border-primary hover:bg-primary-light/30'
                }`}
              >
                <div className="flex items-center gap-3">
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
                <div className="mt-2 text-[12px] text-ink-muted line-clamp-2">{c.description}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div className="card p-4 sm:p-6">
            <h3 className="font-display font-bold text-[15px] mb-4">2. Difficulty mode</h3>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                ['adaptive', 'Adaptive', 'AI scales difficulty'],
                ['fixed', 'Fixed', 'You pick the level'],
              ].map(([v, label, desc]) => (
                <button
                  key={v}
                  onClick={() => setMode(v)}
                  className={`p-4 rounded-xl border text-left transition hover:-translate-y-[1px] ${
                    mode === v
                      ? 'border-accent bg-accent-light ring-2 ring-accent/40'
                      : 'border-black/5 hover:border-accent'
                  }`}
                >
                  <div className="font-display font-bold">{label}</div>
                  <div className="text-[12px] text-ink-muted mt-1">{desc}</div>
                </button>
              ))}
            </div>
            {mode === 'fixed' && (
              <div className="grid grid-cols-3 gap-2">
                {['easy', 'medium', 'hard'].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`p-2.5 rounded-lg border capitalize text-[13px] font-semibold transition ${
                      difficulty === d
                        ? d === 'easy'
                          ? 'border-primary bg-primary-light text-primary-dark'
                          : d === 'medium'
                          ? 'border-amber bg-amber-light text-amber-dark'
                          : 'border-coral bg-coral-light text-coral-dark'
                        : 'border-black/5 text-ink-muted'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card p-4 sm:p-6">
            <h3 className="font-display font-bold text-[15px] mb-4">3. Length & timer</h3>
            <div>
              <label className="label">Questions: {length}</label>
              <input
                type="range"
                min="5"
                max="20"
                step="1"
                value={length}
                onChange={(e) => setLength(parseInt(e.target.value, 10))}
                className="w-full accent-primary"
              />
            </div>
            <div className="mt-4">
              <label className="label">Seconds per question: {time}s</label>
              <input
                type="range"
                min="15"
                max="60"
                step="5"
                value={time}
                onChange={(e) => setTime(parseInt(e.target.value, 10))}
                className="w-full accent-accent"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 card p-4 sm:p-5">
          <div>
            <div className="font-display font-bold">Ready to roll?</div>
            <div className="text-[12.5px] text-ink-muted mt-0.5">
              {length} questions · {time}s each · {mode === 'adaptive' ? 'Adaptive AI' : `Fixed ${difficulty}`}
            </div>
          </div>
          <button onClick={start} disabled={busy} className="btn-primary">
            {busy ? 'Loading…' : 'Start Quiz →'}
          </button>
        </div>
      </div>
    </>
  );
}

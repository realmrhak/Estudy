import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { quizApi } from '../../api/quiz';
import { apiError } from '../../api/client';
import Logo from '../../components/Logo';

export default function QuizArena() {
  const { attemptId } = useParams();
  const nav = useNavigate();
  const loc = useLocation();
  const [attempt, setAttempt] = useState(loc.state?.attempt || null);
  const [question, setQuestion] = useState(loc.state?.question || null);
  const [selected, setSelected] = useState(null);
  const [reveal, setReveal] = useState(null);
  const [score, setScore] = useState(0);
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(attempt?.timePerQuestionSec || 30);
  const [busy, setBusy] = useState(false);
  const [pointsFlash, setPointsFlash] = useState(null);
  const focusLossRef = useRef(0);
  const startTsRef = useRef(Date.now());

  useEffect(() => {
    if (!attempt) {
      quizApi
        .getAttempt(attemptId)
        .then(({ attempt: a }) => {
          if (a.status === 'completed') nav(`/app/quiz/result/${attemptId}`, { replace: true });
          else nav('/app/quiz', { replace: true });
        })
        .catch(() => nav('/app/quiz', { replace: true }));
    }
  }, [attempt, attemptId, nav]);

  useEffect(() => {
    setSelected(null);
    setReveal(null);
    setSecondsLeft(attempt?.timePerQuestionSec || 30);
    startTsRef.current = Date.now();
  }, [question?._id, attempt?.timePerQuestionSec]);

  useEffect(() => {
    if (reveal) return;
    if (secondsLeft <= 0) {
      handleSkip(true);
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, reveal]);

  useEffect(() => {
    const onBlur = () => {
      focusLossRef.current += 1;
      toast('Stay focused — focus loss recorded', { icon: '⚠️' });
    };
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) onBlur();
    });
    return () => {
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const submitAnswer = useCallback(
    async (idx) => {
      if (!question || reveal || busy) return;
      setBusy(true);
      const timeSpentSec = Math.max(0, Math.round((Date.now() - startTsRef.current) / 1000));
      try {
        const res = await quizApi.answer({
          attemptId: attempt._id,
          questionId: question._id,
          selectedIndex: idx,
          timeSpentSec,
          focusLossEvents: focusLossRef.current,
        });
        focusLossRef.current = 0;
        setReveal({ correctIndex: res.correctIndex, correct: res.correct, earned: res.earned });
        setScore(res.score);
        setIndex(res.index);
        if (res.earned > 0) {
          setPointsFlash(res.earned);
          setTimeout(() => setPointsFlash(null), 1100);
        }
        setTimeout(() => {
          if (res.completed) {
            nav(`/app/quiz/result/${attempt._id}`, { state: { summary: res.summary } });
          } else if (res.nextQuestion) {
            setQuestion(res.nextQuestion);
          }
        }, 1200);
      } catch (err) {
        toast.error(apiError(err, 'Could not submit answer'));
      } finally {
        setBusy(false);
      }
    },
    [attempt, question, reveal, busy, nav]
  );

  const handleSkip = async (auto = false) => {
    if (!question || reveal || busy) return;
    setBusy(true);
    try {
      const res = await quizApi.skip({ attemptId: attempt._id, questionId: question._id });
      setReveal({ correctIndex: -1, correct: false, earned: 0 });
      setIndex(res.index);
      if (auto) toast('Time up — moving on', { icon: '⏱️' });
      setTimeout(() => {
        if (res.completed) {
          nav(`/app/quiz/result/${attempt._id}`, { state: { summary: res.summary } });
        } else if (res.nextQuestion) {
          setQuestion(res.nextQuestion);
        }
      }, 800);
    } catch (err) {
      toast.error(apiError(err, 'Could not skip'));
    } finally {
      setBusy(false);
    }
  };

  const exitQuiz = async () => {
    if (!confirm('Exit this quiz? Your progress will be saved as completed.')) return;
    try {
      await quizApi.finish(attempt._id);
      nav(`/app/quiz/result/${attempt._id}`);
    } catch {
      nav('/app/dashboard');
    }
  };

  if (!attempt || !question) {
    return (
      <div className="min-h-screen grid place-items-center bg-canvas">
        <div className="text-ink-muted">Preparing quiz…</div>
      </div>
    );
  }

  const total = attempt.plannedLength;
  const progressPct = ((index + (reveal ? 1 : 0)) / total) * 100;
  const timeRatio = secondsLeft / (attempt.timePerQuestionSec || 30);
  const timerColor = timeRatio > 0.5 ? '#6366F1' : timeRatio > 0.25 ? '#F59E0B' : '#EC4899';

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <div className="bg-navy text-white px-4 sm:px-7 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Logo light size={15} />
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="px-3 py-1 rounded-full bg-white/10 text-[12px]">
            <span className="text-white/60">Q</span>{' '}
            <span className="font-semibold">{index + 1}/{total}</span>
          </span>
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-bold ${
              question.difficulty === 'easy'
                ? 'bg-primary-light text-primary-dark'
                : question.difficulty === 'medium'
                ? 'bg-amber-light text-amber-dark'
                : 'bg-coral-light text-coral-dark'
            }`}
          >
            {question.difficulty.toUpperCase()}
          </span>
          <span className="px-3 py-1 rounded-full bg-white/10 text-[12px]">
            <span className="text-white/60">Score</span>{' '}
            <span className="font-display font-bold text-primary">{score}</span>
            {pointsFlash && (
              <span className="flash-pts inline-block ml-1 text-primary font-bold">+{pointsFlash}</span>
            )}
          </span>
          <button onClick={exitQuiz} className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-coral text-[12px]">
            Exit
          </button>
        </div>
      </div>

      <div className="bg-white border-b border-black/5 px-4 sm:px-7 pt-3 pb-3">
        <div className="flex gap-1.5">
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-[5px] rounded-full transition ${
                i < index
                  ? 'bg-primary'
                  : i === index
                  ? 'bg-accent'
                  : 'bg-black/10'
              }`}
            />
          ))}
        </div>
        <div className="flex justify-between mt-1.5 text-[11px] text-ink-subtle">
          <span><strong className="text-ink">Question {index + 1}</strong> of {total}</span>
          <span>{Math.round(progressPct)}% complete</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_300px] gap-4 sm:gap-5 p-4 sm:p-7 flex-1">
        <div className="space-y-4">
          <div className="card p-7 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-accent" />
            <div className="text-[11px] uppercase tracking-[1px] text-ink-subtle mb-2 font-medium">
              Question {index + 1}
            </div>
            <h2 className="font-display font-bold text-xl leading-snug">{question.text}</h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {question.options.map((opt, i) => {
              const letter = String.fromCharCode(65 + i);
              let cls = 'border-black/10 hover:border-accent hover:bg-accent-light';
              if (reveal) {
                if (i === reveal.correctIndex) cls = 'border-primary bg-primary-light';
                else if (i === selected && !reveal.correct) cls = 'border-coral bg-coral-light';
                else cls = 'border-black/5 opacity-70';
              } else if (selected === i) {
                cls = 'border-accent bg-accent-light';
              }
              return (
                <button
                  key={i}
                  onClick={() => {
                    if (reveal || busy) return;
                    setSelected(i);
                    submitAnswer(i);
                  }}
                  disabled={busy || !!reveal}
                  className={`text-left border-[1.5px] rounded-xl p-4 flex items-center gap-3 transition ${cls}`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg grid place-items-center font-display font-bold text-[12px] border-[1.5px] ${
                      reveal && i === reveal.correctIndex
                        ? 'bg-primary text-white border-primary'
                        : reveal && i === selected
                        ? 'bg-coral text-white border-coral'
                        : selected === i
                        ? 'bg-accent text-white border-accent'
                        : 'bg-canvas border-black/10 text-ink-muted'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="text-[14.5px] font-medium">{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <button
              onClick={() => handleSkip(false)}
              disabled={busy || !!reveal}
              className="text-[13px] text-ink-subtle hover:text-coral font-semibold"
            >
              Skip question →
            </button>
            <div className="text-[13px] text-ink-muted">
              Tip: Faster answers earn bonus points
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card bg-navy text-white p-5 text-center">
            <div className="relative w-24 h-24 mx-auto mb-2">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="7" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke={timerColor}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 42}
                  strokeDashoffset={(2 * Math.PI * 42) * (1 - timeRatio)}
                  style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center font-display font-extrabold text-2xl">
                {secondsLeft}
              </div>
            </div>
            <div className="text-[11px] uppercase tracking-[1px] text-white/40">Time remaining</div>
          </div>

          <div className="card p-5">
            <div className="text-[11px] uppercase tracking-[1px] text-ink-subtle font-medium mb-3">
              Stats this run
            </div>
            <div className="space-y-2.5 text-[13px]">
              <Row label="Score" value={score} />
              <Row label="Question" value={`${index + 1}/${total}`} />
              <Row label="Difficulty" value={question.difficulty} />
            </div>
          </div>

          <div className="card p-5 bg-accent-light border border-accent/20">
            <div className="font-display font-bold text-[13px] mb-1 text-accent">Adaptive engine</div>
            <div className="text-[12.5px] text-ink-muted leading-relaxed">
              The next question's difficulty adjusts based on your accuracy and answer speed.
              Stay sharp to climb to harder, higher-scoring questions.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-muted">{label}</span>
      <span className="font-display font-bold capitalize">{value}</span>
    </div>
  );
}

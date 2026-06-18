import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Topbar from '../../components/Topbar';
import Avatar from '../../components/Avatar';
import { multiplayerApi } from '../../api/quiz';
import { apiError } from '../../api/client';
import { getSocket } from '../../lib/socket';
import { useAuth } from '../../context/AuthContext';

export default function MultiplayerRoom() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [room, setRoom] = useState(null);
  const [question, setQuestion] = useState(null);
  const [reveal, setReveal] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(20);
  const [busy, setBusy] = useState(false);
  const startTsRef = useRef(Date.now());

  useEffect(() => {
    let alive = true;
    multiplayerApi.get(roomId).then(({ room }) => {
      if (alive) setRoom(room);
    });
    const socket = getSocket();
    socket.emit('room:join', { roomId });
    const onUpdate = ({ room }) => {
      if (alive) setRoom(room);
    };
    socket.on('room:update', onUpdate);
    const interval = setInterval(() => {
      multiplayerApi.get(roomId).then(({ room: r }) => {
        if (!alive) return;
        if (r.status !== 'waiting' && !question && r.currentIndex >= 0) {
          loadCurrent(r);
        }
        setRoom(r);
      });
    }, 3000);
    return () => {
      alive = false;
      socket.emit('room:leave', { roomId });
      socket.off('room:update', onUpdate);
      clearInterval(interval);
    };
  }, [roomId]);

  useEffect(() => {
    setReveal(null);
    if (room?.timePerQuestionSec) setSecondsLeft(room.timePerQuestionSec);
    startTsRef.current = Date.now();
  }, [question?._id]);

  useEffect(() => {
    if (reveal || !question) return;
    if (secondsLeft <= 0) {
      submit(-1);
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, reveal, question]);

  const loadCurrent = async (r) => {
    if (!r) return;
    if (r.currentIndex < 0) return;
    setReveal(null);
  };

  const startMatch = async () => {
    setBusy(true);
    try {
      const res = await multiplayerApi.start(roomId);
      setRoom(res.room);
      setQuestion(res.question);
      getSocket().emit('room:broadcast', { roomId });
    } catch (err) {
      toast.error(apiError(err, 'Could not start'));
    } finally {
      setBusy(false);
    }
  };

  const submit = async (selectedIndex) => {
    if (!question || reveal || busy) return;
    setBusy(true);
    const timeSpentSec = Math.max(0, Math.round((Date.now() - startTsRef.current) / 1000));
    try {
      const res = await multiplayerApi.answer(roomId, { selectedIndex, timeSpentSec });
      setRoom(res.room);
      setReveal({ correctIndex: res.correctIndex, correct: res.correct, earned: res.earned });
      getSocket().emit('room:broadcast', { roomId });
      setTimeout(() => {
        if (res.room.status === 'completed') {
          setQuestion(null);
        } else if (res.nextQuestion) {
          setQuestion(res.nextQuestion);
        }
      }, 1300);
    } catch (err) {
      toast.error(apiError(err, 'Could not submit'));
    } finally {
      setBusy(false);
    }
  };

  if (!room) return <div className="p-7 text-ink-muted">Loading room…</div>;

  const me = room.players.find((p) => p.userId === user?._id);
  const isHost = room.players.find((p) => p.userId === user?._id)?.isHost;

  return (
    <>
      <Topbar
        title={`Room ${room.code}`}
        subtitle={`${room.categoryName} · ${room.plannedLength} questions · ${room.timePerQuestionSec}s each`}
        right={
          <button onClick={() => nav('/app/multiplayer')} className="btn-ghost">
            Leave
          </button>
        }
      />
      <div className="p-7 flex-1">
        <div className="grid lg:grid-cols-[1fr_320px] gap-5">
          <div>
            {room.status === 'waiting' && (
              <div className="card p-8 text-center">
                <div className="text-[11px] uppercase tracking-[1.4px] text-ink-subtle">Room code</div>
                <div className="font-display font-extrabold text-5xl tracking-[8px] my-3 text-primary-dark">
                  {room.code}
                </div>
                <p className="text-ink-muted text-sm mb-5">
                  Share this code with friends. Match starts when host clicks start.
                </p>
                {isHost ? (
                  <button onClick={startMatch} disabled={busy} className="btn-primary">
                    {busy ? 'Starting…' : 'Start Match'}
                  </button>
                ) : (
                  <div className="text-[13px] text-ink-muted">Waiting for host to start the match…</div>
                )}
              </div>
            )}

            {room.status === 'in_progress' && question && (
              <div>
                <div className="card p-7 mb-4 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-accent" />
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-[11px] uppercase tracking-[1px] text-ink-subtle">
                      Question {room.currentIndex + 1} / {room.plannedLength}
                    </div>
                    <div className="font-display font-extrabold text-2xl text-primary-dark">{secondsLeft}s</div>
                  </div>
                  <h2 className="font-display font-bold text-xl leading-snug">{question.text}</h2>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {question.options.map((opt, i) => {
                    let cls = 'border-black/10 hover:border-accent hover:bg-accent-light';
                    if (reveal) {
                      if (i === reveal.correctIndex) cls = 'border-primary bg-primary-light';
                      else cls = 'border-black/5 opacity-70';
                    }
                    return (
                      <button
                        key={i}
                        onClick={() => submit(i)}
                        disabled={busy || !!reveal}
                        className={`text-left border-[1.5px] rounded-xl p-4 flex items-center gap-3 transition ${cls}`}
                      >
                        <span className="w-8 h-8 rounded-lg grid place-items-center bg-canvas border border-black/10 font-display font-bold text-[12px] text-ink-muted">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className="font-medium">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {room.status === 'completed' && (
              <div className="card p-8 text-center">
                <div className="text-5xl mb-3">🏆</div>
                <h2 className="font-display font-extrabold text-3xl">Match Complete!</h2>
                <p className="text-ink-muted mt-2">Final standings:</p>
                <div className="mt-6 max-w-md mx-auto space-y-2">
                  {[...room.players]
                    .sort((a, b) => b.score - a.score)
                    .map((p, i) => (
                      <div
                        key={p.userId}
                        className={`flex items-center gap-3 p-3 rounded-xl border ${
                          i === 0
                            ? 'border-amber bg-amber-light'
                            : 'border-black/5 bg-white'
                        }`}
                      >
                        <div className="font-display font-extrabold text-xl w-7 text-center">
                          {i + 1}
                        </div>
                        <Avatar name={p.name} color={p.avatarColor} size={32} />
                        <div className="flex-1 text-left font-medium">{p.name}</div>
                        <div className="font-display font-bold text-primary-dark">{p.score}</div>
                      </div>
                    ))}
                </div>
                <button onClick={() => nav('/app/multiplayer')} className="btn-primary mt-6">
                  Back to Lobby
                </button>
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <div className="card p-5">
              <h3 className="font-display font-bold text-[14px] mb-3">Players ({room.players.length}/4)</h3>
              <div className="space-y-2">
                {room.players.map((p) => (
                  <div
                    key={p.userId}
                    className={`flex items-center gap-3 p-2 rounded-lg ${
                      p.userId === user?._id ? 'bg-primary-light/40' : ''
                    }`}
                  >
                    <Avatar name={p.name} color={p.avatarColor} size={30} />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium truncate">
                        {p.name} {p.isHost && <span className="chip bg-amber-light text-amber-dark ml-1">Host</span>}
                      </div>
                      <div className="text-[11px] text-ink-muted">
                        {p.correct}/{room.plannedLength} correct
                      </div>
                    </div>
                    <div className="font-display font-bold text-primary-dark text-[14px]">{p.score}</div>
                  </div>
                ))}
              </div>
            </div>

            {me && (
              <div className="card p-5 bg-navy text-white text-center">
                <div className="text-[11px] uppercase tracking-[1px] text-white/60">Your score</div>
                <div className="font-display font-extrabold text-3xl mt-1">{me.score}</div>
                <div className="text-[11px] text-white/70 mt-1">
                  {me.correct} correct · {me.wrong} wrong
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}

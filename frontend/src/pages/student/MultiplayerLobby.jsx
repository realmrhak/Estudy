import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Topbar from '../../components/Topbar';
import { multiplayerApi, quizApi } from '../../api/quiz';
import { apiError } from '../../api/client';

export default function MultiplayerLobby() {
  const nav = useNavigate();
  const [cats, setCats] = useState([]);
  const [cat, setCat] = useState('');
  const [length, setLength] = useState(8);
  const [time, setTime] = useState(20);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    quizApi.categories().then((r) => {
      setCats(r.categories);
      if (r.categories[0]) setCat(r.categories[0]._id);
    });
  }, []);

  const create = async () => {
    if (!cat) return;
    setBusy(true);
    try {
      const data = await multiplayerApi.create({ categoryId: cat, length, timePerQuestionSec: time });
      nav(`/app/multiplayer/${data.room._id}`);
    } catch (err) {
      toast.error(apiError(err, 'Could not create room'));
    } finally {
      setBusy(false);
    }
  };

  const join = async () => {
    if (!code || code.length !== 6) return toast.error('Enter a 6-character code');
    setBusy(true);
    try {
      const data = await multiplayerApi.join(code.toUpperCase());
      nav(`/app/multiplayer/${data.room._id}`);
    } catch (err) {
      toast.error(apiError(err, 'Could not join room'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Topbar title="Multiplayer Arena" subtitle="Create a private room or join an existing match." />
      <div className="p-7 flex-1">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="card p-6">
            <h3 className="font-display font-bold text-[15px] mb-1">Create a room</h3>
            <p className="text-[13px] text-ink-muted mb-5">Set up a private match and share the code.</p>
            <div className="space-y-4">
              <div>
                <label className="label">Category</label>
                <select className="input" value={cat} onChange={(e) => setCat(e.target.value)}>
                  {cats.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Questions: {length}</label>
                <input
                  type="range"
                  min="5"
                  max="15"
                  value={length}
                  onChange={(e) => setLength(parseInt(e.target.value, 10))}
                  className="w-full accent-primary"
                />
              </div>
              <div>
                <label className="label">Time per question: {time}s</label>
                <input
                  type="range"
                  min="10"
                  max="45"
                  step="5"
                  value={time}
                  onChange={(e) => setTime(parseInt(e.target.value, 10))}
                  className="w-full accent-accent"
                />
              </div>
              <button onClick={create} disabled={busy} className="btn-primary w-full">
                {busy ? 'Creating…' : 'Create Room'}
              </button>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-display font-bold text-[15px] mb-1">Join a room</h3>
            <p className="text-[13px] text-ink-muted mb-5">Got a code from a friend? Enter it below.</p>
            <div className="space-y-4">
              <div>
                <label className="label">Room code</label>
                <input
                  className="input uppercase tracking-[6px] text-center font-display font-extrabold text-2xl"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 6))}
                  placeholder="ABCDEF"
                />
              </div>
              <button onClick={join} disabled={busy} className="btn-accent w-full">
                {busy ? 'Joining…' : 'Join Match'}
              </button>
            </div>
            <div className="mt-5 p-4 rounded-xl bg-accent-light text-[12.5px] text-ink-muted">
              <strong className="text-accent block mb-1">Tip</strong>
              Players score based on correctness AND speed — quick fingers win.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Topbar from '../../components/Topbar';
import Empty from '../../components/Empty';
import { quizApi } from '../../api/quiz';
import { ListSkeleton } from '../../components/Skeleton';
import { apiError } from '../../api/client';
import toast from 'react-hot-toast';
import { paginate } from '../../utils/validation';

const PAGE_SIZE = 10;

export default function HistoryPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    quizApi
      .myHistory()
      .then((r) => {
        if (alive) setList(r.attempts || []);
      })
      .catch((err) => {
        if (alive) toast.error(apiError(err, 'Could not load history'));
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const pageItems = useMemo(() => paginate(list, page, PAGE_SIZE), [list, page]);

  return (
    <>
      <Topbar title="Quiz History" subtitle="Every completed run, tracked." />
      <div className="p-4 sm:p-7 flex-1">
        {loading ? (
          <ListSkeleton rows={5} />
        ) : list.length === 0 ? (
          <Empty
            title="No history yet"
            subtitle="Your completed quizzes will appear here."
            action={<Link to="/app/quiz" className="btn-primary">Take a quiz</Link>}
          />
        ) : (
          <>
            <div className="card overflow-hidden anim-in">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-[13.5px]">
                  <thead className="bg-canvas text-[11px] uppercase tracking-wider text-ink-subtle">
                    <tr>
                      <th className="text-left px-5 py-3">Category</th>
                      <th className="text-left px-3 py-3">Mode</th>
                      <th className="text-right px-3 py-3">Score</th>
                      <th className="text-right px-3 py-3">Correct</th>
                      <th className="text-right px-3 py-3">When</th>
                      <th className="px-5 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {pageItems.map((a) => (
                      <tr key={a._id} className="hover:bg-canvas/60 transition">
                        <td className="px-5 py-3 font-medium">{a.categoryName}</td>
                        <td className="px-3 py-3 capitalize text-ink-muted">{a.mode}</td>
                        <td className="px-3 py-3 text-right font-display font-bold text-primary-dark">{a.score}</td>
                        <td className="px-3 py-3 text-right">{a.correctCount}/{a.plannedLength}</td>
                        <td className="px-3 py-3 text-right text-ink-muted">
                          {new Date(a.finishedAt).toLocaleString()}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Link
                            to={`/app/quiz/result/${a._id}`}
                            className="text-primary font-semibold hover:underline"
                          >
                            View →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <div className="text-[12px] text-ink-muted">
                  Page {page} of {totalPages} · {list.length} attempts
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn-ghost text-[13px] px-3 py-1.5"
                  >
                    ← Prev
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="btn-ghost text-[13px] px-3 py-1.5"
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

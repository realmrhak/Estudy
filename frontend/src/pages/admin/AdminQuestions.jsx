import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Topbar from '../../components/Topbar';
import Modal from '../../components/Modal';
import Empty from '../../components/Empty';
import Spinner from '../../components/Spinner';
import { TableSkeleton } from '../../components/Skeleton';
import { adminApi, quizApi } from '../../api/quiz';
import { apiError } from '../../api/client';

const blank = {
  text: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  difficulty: 'easy',
  explanation: '',
  categoryId: '',
};

const PAGE_SIZE = 20;

export default function AdminQuestions() {
  const [list, setList] = useState([]);
  const [cats, setCats] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ categoryId: '', difficulty: '', search: '' });
  const [modal, setModal] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    setLoading(true);
    adminApi
      .listQuestions({
        categoryId: filters.categoryId || undefined,
        difficulty: filters.difficulty || undefined,
        search: filters.search || undefined,
        page,
        limit: PAGE_SIZE,
      })
      .then((r) => {
        setList(r.questions || []);
        setTotal(r.total || 0);
      })
      .catch((err) => toast.error(apiError(err, 'Could not load questions')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    quizApi.categories().then((r) => setCats(r.categories || []));
  }, []);

  useEffect(() => {
    refresh();
  }, [filters.categoryId, filters.difficulty, filters.search, page]);

  const openCreate = () => {
    setErrors({});
    setModal({ ...blank, categoryId: cats[0]?._id || '' });
  };
  const openEdit = (q) => {
    setErrors({});
    setModal({ ...q, options: [...q.options] });
  };

  const validate = () => {
    const e = {};
    if (!modal.text || modal.text.trim().length < 5) e.text = 'Question text must be at least 5 characters';
    if (!modal.categoryId) e.categoryId = 'Pick a category';
    if (!Array.isArray(modal.options) || modal.options.length < 2) e.options = 'Provide at least 2 options';
    if (modal.options.some((o) => !o || !o.trim())) e.options = 'All options must be filled';
    if (modal.correctIndex >= modal.options.length) e.correctIndex = 'Mark one option as correct';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) return;
    setBusy(true);
    try {
      const payload = {
        ...modal,
        text: modal.text.trim(),
        options: modal.options.map((o) => o.trim()),
      };
      if (modal._id) {
        await adminApi.updateQuestion(modal._id, payload);
        toast.success('Question updated');
      } else {
        await adminApi.createQuestion(payload);
        toast.success('Question added');
      }
      setModal(null);
      refresh();
    } catch (err) {
      toast.error(apiError(err, 'Save failed'));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this question? This cannot be undone.')) return;
    try {
      await adminApi.deleteQuestion(id);
      toast.success('Deleted');
      refresh();
    } catch (err) {
      toast.error(apiError(err));
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <Topbar
        title="Questions"
        subtitle="Add, edit and curate the question bank."
        right={<button onClick={openCreate} className="btn-primary">+ New Question</button>}
      />
      <div className="p-4 sm:p-7 flex-1">
        <div className="card p-4 mb-5 flex flex-wrap gap-3 items-center">
          <input
            placeholder="Search…"
            value={filters.search}
            onChange={(e) => {
              setPage(1);
              setFilters({ ...filters, search: e.target.value });
            }}
            className="input max-w-sm"
            aria-label="Search questions"
          />
          <select
            value={filters.categoryId}
            onChange={(e) => {
              setPage(1);
              setFilters({ ...filters, categoryId: e.target.value });
            }}
            className="input max-w-xs"
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {cats.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <select
            value={filters.difficulty}
            onChange={(e) => {
              setPage(1);
              setFilters({ ...filters, difficulty: e.target.value });
            }}
            className="input max-w-xs"
            aria-label="Filter by difficulty"
          >
            <option value="">All difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <span className="text-[12px] text-ink-muted ml-auto">{total} results</span>
        </div>

        {loading ? (
          <TableSkeleton rows={6} cols={4} />
        ) : list.length === 0 ? (
          <Empty
            title="No questions found"
            subtitle="Try clearing filters or add a new one."
            action={<button onClick={openCreate} className="btn-primary">+ New Question</button>}
          />
        ) : (
          <div className="card overflow-hidden anim-in">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-[13px]">
                <thead className="bg-canvas text-[11px] uppercase tracking-wider text-ink-subtle">
                  <tr>
                    <th className="text-left px-4 py-3">Question</th>
                    <th className="text-left px-3 py-3">Category</th>
                    <th className="text-left px-3 py-3">Difficulty</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {list.map((q) => (
                    <tr key={q._id} className="hover:bg-canvas/60 transition">
                      <td className="px-4 py-3 max-w-md truncate">{q.text}</td>
                      <td className="px-3 py-3 text-ink-muted">{q.categoryName}</td>
                      <td className="px-3 py-3">
                        <span className={`chip-${q.difficulty}`}>{q.difficulty}</span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button onClick={() => openEdit(q)} className="text-accent font-semibold mr-3 hover:underline">Edit</button>
                        <button onClick={() => remove(q._id)} className="text-coral font-semibold hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-3 border-t border-black/5">
                <div className="text-[12px] text-ink-muted">
                  Page {page} of {totalPages}
                </div>
                <div className="flex gap-2">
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
          </div>
        )}
      </div>

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?._id ? 'Edit Question' : 'New Question'}
        footer={
          <>
            <button onClick={() => setModal(null)} className="btn-ghost">Cancel</button>
            <button onClick={save} disabled={busy} className="btn-primary">
              {busy ? <Spinner className="mr-1" /> : null}
              {busy ? 'Saving…' : 'Save'}
            </button>
          </>
        }
      >
        {modal && (
          <div className="space-y-3">
            <div>
              <label className="label">Question text</label>
              <textarea
                className={`input min-h-[80px] ${errors.text ? 'input-error' : ''}`}
                value={modal.text}
                onChange={(e) => setModal({ ...modal, text: e.target.value })}
              />
              {errors.text && <p className="form-error">{errors.text}</p>}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="label">Category</label>
                <select
                  className={`input ${errors.categoryId ? 'input-error' : ''}`}
                  value={modal.categoryId}
                  onChange={(e) => setModal({ ...modal, categoryId: e.target.value })}
                >
                  {cats.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="form-error">{errors.categoryId}</p>}
              </div>
              <div>
                <label className="label">Difficulty</label>
                <select
                  className="input"
                  value={modal.difficulty}
                  onChange={(e) => setModal({ ...modal, difficulty: e.target.value })}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">Options (mark correct)</label>
              <div className="space-y-2">
                {modal.options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correct"
                      checked={modal.correctIndex === i}
                      onChange={() => setModal({ ...modal, correctIndex: i })}
                      className="accent-primary"
                      aria-label={`Mark option ${String.fromCharCode(65 + i)} as correct`}
                    />
                    <input
                      className={`input flex-1 ${errors.options ? 'input-error' : ''}`}
                      placeholder={`Option ${String.fromCharCode(65 + i)}`}
                      value={opt}
                      onChange={(e) => {
                        const next = [...modal.options];
                        next[i] = e.target.value;
                        setModal({ ...modal, options: next });
                      }}
                    />
                  </div>
                ))}
              </div>
              {errors.options && <p className="form-error">{errors.options}</p>}
              {errors.correctIndex && <p className="form-error">{errors.correctIndex}</p>}
            </div>
            <div>
              <label className="label">Explanation (optional)</label>
              <input
                className="input"
                value={modal.explanation || ''}
                onChange={(e) => setModal({ ...modal, explanation: e.target.value })}
              />
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

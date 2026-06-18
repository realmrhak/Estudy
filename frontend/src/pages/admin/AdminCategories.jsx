import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Topbar from '../../components/Topbar';
import Modal from '../../components/Modal';
import Empty from '../../components/Empty';
import Spinner from '../../components/Spinner';
import { adminApi, quizApi } from '../../api/quiz';
import { apiError } from '../../api/client';

const blank = { name: '', description: '', icon: '', color: '#6366F1' };

export default function AdminCategories() {
  const [list, setList] = useState([]);
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  const refresh = () => {
    setLoading(true);
    quizApi
      .categories()
      .then((r) => setList(r.categories || []))
      .catch((err) => toast.error(apiError(err, 'Could not load categories')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    refresh();
  }, []);

  const validate = () => {
    const e = {};
    if (!modal.name || modal.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (modal.name && modal.name.length > 60) e.name = 'Name must be under 60 characters';
    if (modal.description && modal.description.length > 280) e.description = 'Description too long';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) return;
    setBusy(true);
    try {
      if (modal._id) {
        await adminApi.updateCategory(modal._id, modal);
        toast.success('Category updated');
      } else {
        await adminApi.createCategory(modal);
        toast.success('Category created');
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
    if (!confirm('Archive this category? Existing questions remain, but it won’t appear in new quizzes.')) return;
    try {
      await adminApi.deleteCategory(id);
      toast.success('Archived');
      refresh();
    } catch (err) {
      toast.error(apiError(err));
    }
  };

  return (
    <>
      <Topbar
        title="Categories"
        subtitle="Organize the question bank into focused topics."
        right={<button onClick={() => { setErrors({}); setModal({ ...blank }); }} className="btn-primary">+ New Category</button>}
      />
      <div className="p-4 sm:p-7 flex-1">
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card p-5 h-40">
                <div className="skeleton-shimmer h-4 w-24 mb-3 rounded" />
                <div className="skeleton-shimmer h-3 w-16 mb-2 rounded" />
                <div className="skeleton-shimmer h-3 w-full rounded" />
              </div>
            ))}
          </div>
        ) : list.length === 0 ? (
          <Empty
            title="No categories"
            subtitle="Create your first category to organize questions."
            action={<button onClick={() => { setErrors({}); setModal({ ...blank }); }} className="btn-primary">+ New Category</button>}
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
            {list.map((c) => (
              <div key={c._id} className="card-hover p-5">
                <div className="flex items-start gap-3">
                  <div
                    className="w-12 h-12 rounded-xl grid place-items-center text-white font-display font-bold shrink-0"
                    style={{ background: c.color || '#6366F1' }}
                  >
                    {c.icon || c.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold truncate">{c.name}</div>
                    <div className="text-[11.5px] text-ink-muted">{c.questionCount} questions</div>
                  </div>
                </div>
                <div className="text-[12.5px] text-ink-muted mt-3 line-clamp-2 min-h-[36px]">
                  {c.description || 'No description.'}
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    onClick={() => { setErrors({}); setModal({ ...c }); }}
                    className="text-accent font-semibold text-[12.5px] hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => remove(c._id)}
                    className="text-coral font-semibold text-[12.5px] hover:underline"
                  >
                    Archive
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?._id ? 'Edit Category' : 'New Category'}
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
              <label className="label">Name</label>
              <input
                className={`input ${errors.name ? 'input-error' : ''}`}
                value={modal.name}
                onChange={(e) => setModal({ ...modal, name: e.target.value })}
              />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Icon (1-3 chars)</label>
                <input
                  className="input"
                  value={modal.icon || ''}
                  onChange={(e) => setModal({ ...modal, icon: e.target.value.slice(0, 3) })}
                />
              </div>
              <div>
                <label className="label">Color</label>
                <input
                  type="color"
                  className="input p-1 h-11"
                  value={modal.color || '#6366F1'}
                  onChange={(e) => setModal({ ...modal, color: e.target.value })}
                  aria-label="Category color"
                />
              </div>
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                className={`input min-h-[80px] ${errors.description ? 'input-error' : ''}`}
                value={modal.description || ''}
                onChange={(e) => setModal({ ...modal, description: e.target.value })}
              />
              {errors.description && <p className="form-error">{errors.description}</p>}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import Topbar from '../../components/Topbar';
import Avatar from '../../components/Avatar';
import Empty from '../../components/Empty';
import { TableSkeleton } from '../../components/Skeleton';
import { adminApi } from '../../api/quiz';
import { apiError } from '../../api/client';
import { paginate } from '../../utils/validation';

const PAGE_SIZE = 15;

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      setLoading(true);
      adminApi
        .listUsers({ search })
        .then((r) => alive && setUsers(r.users || []))
        .catch((err) => alive && toast.error(apiError(err, 'Could not load users')))
        .finally(() => alive && setLoading(false));
    }, 250);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [search]);

  const totalPages = Math.max(1, Math.ceil(users.length / PAGE_SIZE));
  const pageUsers = useMemo(() => paginate(users, page, PAGE_SIZE), [users, page]);

  const moderate = async (id, action) => {
    try {
      await adminApi.moderate(id, action);
      toast.success(`Action: ${action}`);
      // Refresh
      adminApi.listUsers({ search }).then((r) => setUsers(r.users || []));
    } catch (err) {
      toast.error(apiError(err));
    }
  };

  return (
    <>
      <Topbar title="Users" subtitle="Moderate accounts, manage roles, ban abuse." />
      <div className="p-4 sm:p-7 flex-1">
        <div className="card p-4 mb-5 flex flex-wrap items-center gap-3">
          <input
            className="input max-w-sm"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            aria-label="Search users"
          />
          <span className="text-[12px] text-ink-muted ml-auto">{users.length} accounts</span>
        </div>
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : users.length === 0 ? (
          <Empty title="No users" subtitle="Try a different search term." />
        ) : (
          <div className="card overflow-hidden anim-in">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-[13px]">
                <thead className="bg-canvas text-[11px] uppercase tracking-wider text-ink-subtle">
                  <tr>
                    <th className="text-left px-4 py-3">User</th>
                    <th className="text-left px-3 py-3">Email</th>
                    <th className="text-left px-3 py-3">Role</th>
                    <th className="text-left px-3 py-3">Status</th>
                    <th className="text-right px-3 py-3">Points</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {pageUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-canvas/60 transition">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.name} color={u.avatarColor} size={32} />
                          <span className="font-medium">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-ink-muted">{u.email}</td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`chip ${
                            u.role === 'admin' ? 'bg-accent text-white' : 'bg-canvas text-ink-muted'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`chip ${
                            u.status === 'active'
                              ? 'bg-primary-light text-primary-dark'
                              : 'bg-coral-light text-coral-dark'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-display font-bold">{u.points || 0}</td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        {u.status === 'active' ? (
                          <button onClick={() => moderate(u._id, 'ban')} className="text-coral font-semibold mr-2 hover:underline">Ban</button>
                        ) : (
                          <button onClick={() => moderate(u._id, 'unban')} className="text-primary font-semibold mr-2 hover:underline">Unban</button>
                        )}
                        {u.role === 'student' ? (
                          <button onClick={() => moderate(u._id, 'promote')} className="text-accent font-semibold hover:underline">Promote</button>
                        ) : (
                          <button onClick={() => moderate(u._id, 'demote')} className="text-amber-dark font-semibold hover:underline">Demote</button>
                        )}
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
    </>
  );
}

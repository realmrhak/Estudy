import { useEffect, useState } from 'react';
import Topbar from '../../components/Topbar';
import Empty from '../../components/Empty';
import { TableSkeleton } from '../../components/Skeleton';
import { adminApi } from '../../api/quiz';
import { apiError } from '../../api/client';
import toast from 'react-hot-toast';

export default function AdminAudit() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    adminApi
      .audit()
      .then((r) => alive && setLogs(r.logs || []))
      .catch((err) => alive && toast.error(apiError(err, 'Could not load audit log')))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <Topbar title="Audit Log" subtitle="Every admin action, captured for accountability." />
      <div className="p-4 sm:p-7 flex-1">
        {loading ? (
          <TableSkeleton rows={6} cols={4} />
        ) : logs.length === 0 ? (
          <Empty title="No audit entries yet" subtitle="Admin actions will be recorded here." />
        ) : (
          <div className="card overflow-hidden anim-in">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-[13px]">
                <thead className="bg-canvas text-[11px] uppercase tracking-wider text-ink-subtle">
                  <tr>
                    <th className="text-left px-4 py-3">Time</th>
                    <th className="text-left px-3 py-3">Actor</th>
                    <th className="text-left px-3 py-3">Action</th>
                    <th className="text-left px-3 py-3">Meta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {logs.map((l) => (
                    <tr key={l._id} className="hover:bg-canvas/60 transition">
                      <td className="px-4 py-2.5 text-ink-muted">{new Date(l.createdAt).toLocaleString()}</td>
                      <td className="px-3 py-2.5 font-medium">{l.actorName}</td>
                      <td className="px-3 py-2.5">
                        <span className="chip bg-accent-light text-accent">{l.action}</span>
                      </td>
                      <td className="px-3 py-2.5 text-ink-muted text-[12px]">
                        {Object.entries(l.meta || {}).map(([k, v]) => `${k}: ${v}`).join(' · ') || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

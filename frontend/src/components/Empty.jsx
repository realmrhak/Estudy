import { Inbox } from 'lucide-react';

export default function Empty({ title = 'Nothing here yet', subtitle, action, icon }) {
  return (
    <div className="card p-8 text-center anim-in">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-brand-soft grid place-items-center mb-3 text-primary">
        {icon || <Inbox size={22} strokeWidth={2} />}
      </div>
      <div className="font-display font-bold text-[15px]">{title}</div>
      {subtitle && <div className="text-[13px] text-ink-muted mt-1 max-w-sm mx-auto">{subtitle}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

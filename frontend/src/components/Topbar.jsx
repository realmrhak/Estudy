import { Menu } from 'lucide-react';

export default function Topbar({ title, subtitle, right, onMenuToggle, className = '' }) {
  return (
    <div
      className={`bg-white border-b border-slate-200/60 px-4 sm:px-7 py-3 flex items-center justify-between sticky top-0 z-10 gap-3 ${className}`}
    >
      <div className="min-w-0 flex items-start gap-2">
        {onMenuToggle && (
          <button
            onClick={onMenuToggle}
            className="lg:hidden mt-0.5 inline-flex items-center justify-center h-9 w-9 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-indigo-600 transition"
            aria-label="Open navigation menu"
          >
            <Menu size={20} strokeWidth={2} />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="font-display font-semibold sm:font-bold text-[15px] sm:text-[17px] lg:text-[19px] tracking-tight truncate">
            {title}
          </h1>
          {subtitle && (
            <div className="text-[11.5px] sm:text-[12.5px] text-ink-muted truncate">
              {subtitle}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2.5 shrink-0 max-w-[55%] sm:max-w-none overflow-x-auto scroll-area pb-0.5">
        {right}
      </div>
    </div>
  );
}

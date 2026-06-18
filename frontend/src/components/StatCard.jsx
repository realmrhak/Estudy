const COLORS = {
  green:  { bar: '#6366F1', text: '#4F46E5' },  // indigo (was green)
  purple: { bar: '#8B5CF6', text: '#7C3AED' },  // violet
  amber:  { bar: '#F59E0B', text: '#B45309' },
  coral:  { bar: '#EC4899', text: '#BE185D' },  // pink (was coral)
};

export default function StatCard({ label, value, sub, color = 'green', icon }) {
  const c = COLORS[color] || COLORS.green;
  return (
    <div className="card p-4 sm:p-5 relative overflow-hidden anim-in">
      <div
        className="absolute top-0 left-0 right-0 h-[3px]"
        style={{ background: c.bar }}
      />
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-[0.7px] text-ink-subtle font-medium mb-1.5">
            {label}
          </div>
          <div
            className="font-display font-extrabold leading-tight tracking-tight text-2xl sm:text-[26px] lg:text-3xl 2xl:text-[32px]"
            style={{ color: c.text }}
          >
            {value}
          </div>
          {sub && (
            <div className="text-[11px] sm:text-[12px] text-ink-muted mt-1">
              {sub}
            </div>
          )}
        </div>
        {icon && <div>{icon}</div>}
      </div>
    </div>
  );
}

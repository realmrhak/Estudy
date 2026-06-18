export default function Avatar({ name = '?', color = '#6366F1', size = 36 }) {
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <div
      className="rounded-full grid place-items-center text-white font-display font-bold shadow-soft"
      style={{ width: size, height: size, background: color, fontSize: size * 0.38 }}
    >
      {initials || '?'}
    </div>
  );
}

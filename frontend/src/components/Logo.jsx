import { GraduationCap } from 'lucide-react';

export default function Logo({ light = false, size = 18 }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <div
        className="grid place-items-center rounded-lg shadow-soft relative overflow-hidden shrink-0"
        style={{
          width: size + 14,
          height: size + 14,
          backgroundImage: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
        }}
        aria-hidden="true"
      >
        <GraduationCap size={size + 4} strokeWidth={2.2} color="white" />
      </div>
      <div className="leading-tight">
        <div
          className={`font-display font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-ink'
          }`}
          style={{ fontSize: size }}
        >
          Estudy
        </div>
        <div
          className="text-[10px] uppercase tracking-[2px]"
          style={{ color: light ? 'rgba(255,255,255,0.4)' : '#94A3B8' }}
        >
          Adaptive Learning
        </div>
      </div>
    </div>
  );
}

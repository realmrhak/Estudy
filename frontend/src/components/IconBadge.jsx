import {
  Brain,
  Coins,
  Target,
  Flame,
  Users,
  Activity,
  Award,
  Flag,
} from 'lucide-react';

const ICONS = {
  quiz: Brain,
  points: Coins,
  accuracy: Target,
  streak: Flame,
  users: Users,
  activity: Activity,
  score: Award,
  flag: Flag,
};

export default function IconBadge({ name = 'quiz', color = '#6366F1', size = 18 }) {
  const Icon = ICONS[name] || Brain;
  return (
    <span
      className="w-9 h-9 rounded-lg grid place-items-center text-white shadow-soft"
      style={{ background: color }}
      aria-hidden="true"
    >
      <Icon size={size} strokeWidth={2.2} />
    </span>
  );
}

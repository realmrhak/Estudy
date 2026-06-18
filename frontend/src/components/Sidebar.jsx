import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ListChecks,
  Users,
  Trophy,
  BarChart3,
  History,
  Tag,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import Logo from './Logo';
import Avatar from './Avatar';
import { useAuth } from '../context/AuthContext';

const STUDENT_NAV = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/quiz', label: 'Take Quiz', icon: ListChecks },
  { to: '/app/multiplayer', label: 'Multiplayer', icon: Users },
  { to: '/app/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/history', label: 'History', icon: History },
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/questions', label: 'Questions', icon: ListChecks },
  { to: '/admin/categories', label: 'Categories', icon: Tag },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/audit', label: 'Audit Log', icon: ShieldCheck },
];

export default function Sidebar({ admin = false, mobileOpen = false, onClose }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const items = admin ? ADMIN_NAV : STUDENT_NAV;

  return (
    <>
      {mobileOpen && (
        <button
          className="fixed inset-0 bg-black/40 z-30 lg:hidden animate-fade-in backdrop-blur-sm"
          onClick={onClose}
          aria-label="Close sidebar backdrop"
        />
      )}
      <aside
        className={`fixed lg:static top-0 left-0 z-40 h-screen w-[250px] lg:w-[240px] shrink-0
                    bg-sidebar border-r border-sidebar-border flex flex-col
                    transform transition-transform duration-300 ease-out-expo
                    ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        aria-label="Sidebar navigation"
      >
        <div className="px-5 py-5 border-b border-sidebar-border">
          <Logo light={false} size={16} />
        </div>

        <nav
          className="flex-1 py-3 overflow-y-auto scroll-area"
          aria-label={admin ? 'Admin tools' : 'Workspace'}
        >
          <div className="px-5 pt-3 pb-2 text-[10px] uppercase tracking-[1.4px] text-sidebar-muted font-semibold">
            {admin ? 'Admin Tools' : 'Workspace'}
          </div>
          <ul className="space-y-0.5 px-2">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/admin' || item.to === '/app/dashboard'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 text-[13.5px] font-medium rounded-lg
                       transition-all duration-200
                       ${isActive
                          ? 'bg-gradient-brand-soft text-primary-dark border border-primary/20'
                          : 'text-sidebar-text hover:text-sidebar-text-active hover:bg-sidebar-soft border border-transparent'
                       }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          size={18}
                          strokeWidth={2}
                          className={isActive ? 'text-primary' : 'text-sidebar-muted'}
                        />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          {!admin && user?.role === 'admin' && (
            <div className="mt-4">
              <div className="px-5 pt-3 pb-2 text-[10px] uppercase tracking-[1.4px] text-sidebar-muted font-semibold">
                Switch
              </div>
              <button
                onClick={() => {
                  nav('/admin');
                  onClose?.();
                }}
                className="w-full text-left flex items-center gap-3 px-3 py-2.5 mx-2 rounded-lg
                           text-[13.5px] font-medium text-sidebar-text
                           hover:text-sidebar-text-active hover:bg-sidebar-soft transition"
              >
                <ShieldCheck size={18} strokeWidth={2} className="text-sidebar-muted" />
                Admin Panel
              </button>
            </div>
          )}
        </nav>

        <div className="m-3 p-3 rounded-xl bg-sidebar-soft border border-sidebar-border flex items-center gap-3">
          <Avatar name={user?.name} color={user?.avatarColor} size={36} />
          <div className="flex-1 min-w-0">
            <div className="text-[12.5px] font-semibold text-sidebar-text-active truncate">
              {user?.name}
            </div>
            <div className="text-[11px] text-sidebar-muted capitalize">{user?.role}</div>
          </div>
          <button
            onClick={() => {
              logout();
              onClose?.();
            }}
            title="Logout"
            aria-label="Logout"
            className="text-sidebar-muted hover:text-coral hover:bg-white transition p-1.5 rounded-lg"
          >
            <LogOut size={16} strokeWidth={2} />
          </button>
        </div>
      </aside>
    </>
  );
}

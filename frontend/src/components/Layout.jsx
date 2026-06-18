import Sidebar from './Sidebar';
import { useState } from 'react';
import Topbar from './Topbar';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children, admin = false }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      <Sidebar admin={admin} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="flex-1 min-w-0 w-full overflow-y-auto scroll-area flex flex-col">
        {/* Mobile-only top bar with hamburger — visible below the lg breakpoint */}
        <Topbar
          title={admin ? 'Admin Panel' : 'Estudy'}
          subtitle={user?.name ? `Signed in as ${user.name}` : undefined}
          onMenuToggle={() => setMobileOpen(true)}
          className="lg:hidden"
        />
        {children}
      </main>
    </div>
  );
}

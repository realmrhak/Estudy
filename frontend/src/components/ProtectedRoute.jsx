import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="h-screen grid place-items-center text-ink-muted">
        <div className="text-center">
          <div className="w-10 h-10 mx-auto rounded-full border-4 border-primary border-r-transparent animate-spin mb-3" />
          <div className="text-sm">Loading…</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (role && user.role !== role && !(role === 'student' && user.role === 'admin')) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

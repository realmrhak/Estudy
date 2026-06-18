import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import PageTransition from './components/PageTransition';

const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));

const Dashboard = lazy(() => import('./pages/student/Dashboard'));
const QuizSetup = lazy(() => import('./pages/student/QuizSetup'));
const QuizArena = lazy(() => import('./pages/student/QuizArena'));
const QuizResult = lazy(() => import('./pages/student/QuizResult'));
const LeaderboardPage = lazy(() => import('./pages/student/Leaderboard'));
const AnalyticsPage = lazy(() => import('./pages/student/Analytics'));
const HistoryPage = lazy(() => import('./pages/student/History'));
const MultiplayerLobby = lazy(() => import('./pages/student/MultiplayerLobby'));
const MultiplayerRoom = lazy(() => import('./pages/student/MultiplayerRoom'));

const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const AdminQuestions = lazy(() => import('./pages/admin/AdminQuestions'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminAudit = lazy(() => import('./pages/admin/AdminAudit'));

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/app/*"
          element={
            <ProtectedRoute role="student">
              <Layout>
                <PageTransition>
                  <Routes>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="quiz" element={<QuizSetup />} />
                    <Route path="quiz/play/:attemptId" element={<QuizArena />} />
                    <Route path="quiz/result/:attemptId" element={<QuizResult />} />
                    <Route path="leaderboard" element={<LeaderboardPage />} />
                    <Route path="analytics" element={<AnalyticsPage />} />
                    <Route path="history" element={<HistoryPage />} />
                    <Route path="multiplayer" element={<MultiplayerLobby />} />
                    <Route path="multiplayer/:roomId" element={<MultiplayerRoom />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </PageTransition>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute role="admin">
              <Layout admin>
                <PageTransition>
                  <Routes>
                    <Route index element={<AdminOverview />} />
                    <Route path="questions" element={<AdminQuestions />} />
                    <Route path="categories" element={<AdminCategories />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="audit" element={<AdminAudit />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </PageTransition>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

function NotFound() {
  const loc = useLocation();
  return (
    <div className="p-7 flex-1 grid place-items-center">
      <div className="text-center max-w-sm">
        <div className="font-display font-extrabold text-6xl text-ink-subtle">404</div>
        <div className="font-display font-bold text-lg mt-2">Page not found</div>
        <p className="text-ink-muted text-sm mt-1">
          The path <code className="px-1 py-0.5 rounded bg-canvas text-ink">{loc.pathname}</code> doesn’t exist.
        </p>
        <Navigate to="/" replace />
      </div>
    </div>
  );
}

function RouteFallback() {
  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-7">
      <div className="max-w-6xl mx-auto space-y-4">
        <div className="h-14 skeleton-shimmer rounded-2xl" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger">
          <div className="h-28 skeleton-shimmer rounded-2xl" />
          <div className="h-28 skeleton-shimmer rounded-2xl" />
          <div className="h-28 skeleton-shimmer rounded-2xl" />
          <div className="h-28 skeleton-shimmer rounded-2xl" />
        </div>
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="h-72 skeleton-shimmer rounded-2xl lg:col-span-2" />
          <div className="h-72 skeleton-shimmer rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

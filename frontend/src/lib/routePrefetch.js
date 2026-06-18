const prefetchers = {
  quizSetup: () => import('../pages/student/QuizSetup'),
  quizArena: () => import('../pages/student/QuizArena'),
  analytics: () => import('../pages/student/Analytics'),
  leaderboard: () => import('../pages/student/Leaderboard'),
  history: () => import('../pages/student/History'),
  multiplayerLobby: () => import('../pages/student/MultiplayerLobby'),
};

const prefetched = new Set();

export function prefetchRoute(key) {
  if (!prefetchers[key] || prefetched.has(key)) return;
  prefetched.add(key);
  prefetchers[key]().catch(() => {
    prefetched.delete(key);
  });
}

const { collection } = require('../../config/db');
const { ok, asyncHandler } = require('../../utils/http');

const MAX_TREND_POINTS = 12;

const myDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const attempts = await collection('quizAttempts').find({ userId, status: 'completed' });

  // Sort ascending by finishedAt for trend chart
  attempts.sort((a, b) => new Date(a.finishedAt) - new Date(b.finishedAt));

  const totalQuizzes = attempts.length;
  const totalCorrect = attempts.reduce((s, a) => s + (a.correctCount || 0), 0);
  const totalAnswered = attempts.reduce(
    (s, a) => s + (a.correctCount || 0) + (a.wrongCount || 0),
    0
  );
  const totalScore = attempts.reduce((s, a) => s + (a.score || 0), 0);
  const accuracy = totalAnswered ? Number(((totalCorrect / totalAnswered) * 100).toFixed(1)) : 0;
  const avgScore = totalQuizzes ? Math.round(totalScore / totalQuizzes) : 0;

  const trend = attempts.slice(-MAX_TREND_POINTS).map((a) => ({
    date: a.finishedAt,
    score: a.score,
    accuracy:
      (a.correctCount || 0) + (a.wrongCount || 0)
        ? Math.round((a.correctCount / (a.correctCount + a.wrongCount)) * 100)
        : 0,
    category: a.categoryName,
  }));

  const byCat = new Map();
  for (const a of attempts) {
    const v = byCat.get(a.categoryId) || {
      categoryId: a.categoryId,
      categoryName: a.categoryName,
      attempts: 0,
      correct: 0,
      total: 0,
      score: 0,
    };
    v.attempts += 1;
    v.correct += a.correctCount || 0;
    v.total += (a.correctCount || 0) + (a.wrongCount || 0);
    v.score += a.score || 0;
    byCat.set(a.categoryId, v);
  }
  const categoryMastery = [...byCat.values()].map((v) => ({
    ...v,
    accuracy: v.total ? Number(((v.correct / v.total) * 100).toFixed(1)) : 0,
    avgScore: v.attempts ? Math.round(v.score / v.attempts) : 0,
  }));

  const strongest = [...categoryMastery].sort((a, b) => b.accuracy - a.accuracy)[0] || null;
  const weakest = [...categoryMastery].sort((a, b) => a.accuracy - b.accuracy)[0] || null;

  const recommendations = buildRecommendations(categoryMastery, attempts);

  ok(res, {
    summary: {
      totalQuizzes,
      totalScore,
      avgScore,
      accuracy,
      points: req.user.points || 0,
      streak: req.user.streak || 0,
      strongest,
      weakest,
    },
    trend,
    categoryMastery,
    recommendations,
  });
});

function buildRecommendations(catMastery, attempts) {
  const recs = [];
  const weak = [...catMastery]
    .filter((c) => c.attempts >= 1)
    .sort((a, b) => a.accuracy - b.accuracy)[0];
  if (weak && weak.accuracy < 70) {
    recs.push({
      type: 'practice',
      title: `Boost your ${weak.categoryName} accuracy`,
      detail: `You're at ${weak.accuracy}% — try a 10-question adaptive run on ${weak.categoryName}.`,
      categoryId: weak.categoryId,
    });
  }
  const last = attempts[attempts.length - 1];
  if (last && last.focusLossEvents >= 3) {
    recs.push({
      type: 'focus',
      title: 'Stay focused next time',
      detail: 'Your last quiz had multiple focus-loss events — keep the tab active for full points.',
    });
  }
  if (recs.length === 0) {
    recs.push({
      type: 'challenge',
      title: 'Try a multiplayer match',
      detail: 'Test your skills live against a friend or a random opponent.',
    });
  }
  return recs;
}

const adminOverview = asyncHandler(async (req, res) => {
  const [users, attempts, questions, categories] = await Promise.all([
    collection('users').all(),
    collection('quizAttempts').find({ status: 'completed' }),
    collection('questions').all(),
    collection('categories').find({ active: true }),
  ]);

  const totalUsers = users.filter((u) => u.role === 'student').length;
  const activeUsers = users.filter((u) => u.status === 'active' && u.role === 'student').length;
  const flagged = attempts.filter((a) => (a.focusLossEvents || 0) >= 3).length;
  const avgScore = attempts.length
    ? Math.round(attempts.reduce((s, a) => s + (a.score || 0), 0) / attempts.length)
    : 0;

  const since = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weekly = attempts.filter((a) => new Date(a.finishedAt).getTime() >= since);

  const usageByDay = {};
  for (const a of weekly) {
    const day = new Date(a.finishedAt).toISOString().slice(0, 10);
    usageByDay[day] = (usageByDay[day] || 0) + 1;
  }
  const usageSeries = Object.entries(usageByDay)
    .sort()
    .map(([date, count]) => ({ date, count }));

  const catTotals = new Map();
  for (const a of attempts) {
    const v = catTotals.get(a.categoryId) || { name: a.categoryName, attempts: 0, score: 0 };
    v.attempts += 1;
    v.score += a.score || 0;
    catTotals.set(a.categoryId, v);
  }
  const categoryBreakdown = [...catTotals.values()]
    .map((v) => ({ ...v, avgScore: v.attempts ? Math.round(v.score / v.attempts) : 0 }))
    .sort((a, b) => b.attempts - a.attempts)
    .slice(0, 10);

  ok(res, {
    cards: {
      totalUsers,
      activeUsers,
      totalQuizzes: attempts.length,
      avgScore,
      flagged,
      categories: categories.length,
      questions: questions.length,
    },
    usageSeries,
    categoryBreakdown,
  });
});

module.exports = { myDashboard, adminOverview };

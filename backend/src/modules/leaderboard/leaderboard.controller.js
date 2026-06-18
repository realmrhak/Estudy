const { z } = require('zod');
const { collection } = require('../../config/db');
const { ok, asyncHandler } = require('../../utils/http');

const MAX_LEADERBOARD_ROWS = 50;

function publicUserMini(u) {
  if (!u) return null;
  return {
    _id: u._id,
    name: u.name,
    avatarColor: u.avatarColor || '#6366F1',
    initials: (u.name || '?')
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  };
}

const querySchema = z.object({
  period: z.enum(['all', 'weekly', 'monthly']).default('all'),
  limit: z.coerce.number().int().min(1).max(MAX_LEADERBOARD_ROWS).default(50),
});

const global = asyncHandler(async (req, res) => {
  const { period, limit } = querySchema.parse(req.query);
  const sinceMs =
    period === 'weekly'
      ? Date.now() - 7 * 24 * 60 * 60 * 1000
      : period === 'monthly'
        ? Date.now() - 30 * 24 * 60 * 60 * 1000
        : 0;
  const attempts = await collection('quizAttempts').find({ status: 'completed' });
  const filtered = sinceMs ? attempts.filter((a) => new Date(a.finishedAt).getTime() >= sinceMs) : attempts;
  const totals = new Map();
  for (const a of filtered) {
    const t = totals.get(a.userId) || { points: 0, quizzes: 0, correct: 0, total: 0 };
    t.points += a.score || 0;
    t.quizzes += 1;
    t.correct += a.correctCount || 0;
    t.total += (a.correctCount || 0) + (a.wrongCount || 0);
    totals.set(a.userId, t);
  }
  const users = collection('users');
  const rows = await Promise.all(
    [...totals.entries()].map(async ([userId, t]) => {
      const u = await users.findById(userId);
      if (!u || u.status === 'banned') return null;
      return {
        ...publicUserMini(u),
        points: t.points,
        quizzes: t.quizzes,
        accuracy: t.total ? Number(((t.correct / t.total) * 100).toFixed(1)) : 0,
      };
    })
  );
  const sorted = rows
    .filter(Boolean)
    .sort((a, b) => b.points - a.points)
    .slice(0, limit)
    .map((row, i) => ({ rank: i + 1, ...row }));
  ok(res, { period, leaderboard: sorted });
});

const byCategory = asyncHandler(async (req, res) => {
  const attempts = await collection('quizAttempts').find({ status: 'completed', categoryId: req.params.categoryId });
  const totals = new Map();
  for (const a of attempts) {
    const t = totals.get(a.userId) || { points: 0, quizzes: 0 };
    t.points += a.score || 0;
    t.quizzes += 1;
    totals.set(a.userId, t);
  }
  const users = collection('users');
  const rows = await Promise.all(
    [...totals.entries()].map(async ([userId, t]) => {
      const u = await users.findById(userId);
      if (!u || u.status === 'banned') return null;
      return { ...publicUserMini(u), points: t.points, quizzes: t.quizzes };
    })
  );
  const sorted = rows
    .filter(Boolean)
    .sort((a, b) => b.points - a.points)
    .slice(0, 25)
    .map((row, i) => ({ rank: i + 1, ...row }));
  ok(res, { categoryId: req.params.categoryId, leaderboard: sorted });
});

module.exports = { global, byCategory };

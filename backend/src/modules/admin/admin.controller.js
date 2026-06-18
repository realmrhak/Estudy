const { z } = require('zod');
const { collection } = require('../../config/db');
const { ok, asyncHandler, HttpError } = require('../../utils/http');
const { sanitizeForRegex } = require('../../middleware/validate');

const questionSchema = z.object({
  categoryId: z.string().min(1),
  text: z.string().trim().min(5).max(400),
  options: z.array(z.string().trim().min(1).max(200)).min(2).max(6),
  correctIndex: z.number().int().min(0).max(5),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  explanation: z.string().max(400).optional().default(''),
  tags: z.array(z.string().max(30)).optional().default([]),
});

const updateQuestionSchema = questionSchema.partial();

const moderateSchema = z.object({
  action: z.enum(['ban', 'unban', 'warn', 'promote', 'demote']),
});

const listQuerySchema = z.object({
  categoryId: z.string().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  search: z.string().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

const listUsersQuerySchema = z.object({
  search: z.string().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

const listQuestions = asyncHandler(async (req, res) => {
  const { categoryId, difficulty, search, page, limit } = listQuerySchema.parse(req.query);
  const [allQs, cats] = await Promise.all([
    collection('questions').all(),
    collection('categories').all(),
  ]);

  let qs = allQs;
  if (categoryId) qs = qs.filter((q) => q.categoryId === categoryId);
  if (difficulty) qs = qs.filter((q) => q.difficulty === difficulty);
  if (search) {
    const re = new RegExp(sanitizeForRegex(search), 'i');
    qs = qs.filter((q) => re.test(q.text));
  }

  qs.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  const total = qs.length;
  const start = (page - 1) * limit;
  const pageRows = qs.slice(start, start + limit).map((q) => ({
    ...q,
    categoryName: cats.find((c) => c._id === q.categoryId)?.name || '—',
  }));

  ok(res, {
    questions: pageRows,
    total,
    page,
    limit,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
});

const createQuestion = asyncHandler(async (req, res) => {
  if (req.body.correctIndex >= req.body.options.length)
    throw new HttpError(400, 'correctIndex must be within options range');
  const cat = await collection('categories').findById(req.body.categoryId);
  if (!cat) throw new HttpError(404, 'Category not found');
  const q = await collection('questions').insert({ ...req.body, active: true });
  await audit(req.user, 'question.create', { id: q._id });
  ok(res, { question: q }, 201);
});

const updateQuestion = asyncHandler(async (req, res) => {
  const patch = updateQuestionSchema.parse(req.body);
  if (patch.options && patch.correctIndex != null && patch.correctIndex >= patch.options.length) {
    throw new HttpError(400, 'correctIndex must be within options range');
  }
  const q = await collection('questions').updateById(req.params.id, patch);
  if (!q) throw new HttpError(404, 'Question not found');
  await audit(req.user, 'question.update', { id: q._id });
  ok(res, { question: q });
});

const deleteQuestion = asyncHandler(async (req, res) => {
  const ok2 = await collection('questions').deleteById(req.params.id);
  if (!ok2) throw new HttpError(404, 'Question not found');
  await audit(req.user, 'question.delete', { id: req.params.id });
  ok(res, { deleted: true });
});

const listUsers = asyncHandler(async (req, res) => {
  const { search, page, limit } = listUsersQuerySchema.parse(req.query);
  const term = (search || '').toLowerCase();
  const allUsers = await collection('users').all();
  const filtered = allUsers.filter(
    (u) => !term || u.name.toLowerCase().includes(term) || u.email.includes(term)
  );
  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const total = filtered.length;
  const start = (page - 1) * limit;
  const rows = filtered
    .slice(start, start + limit)
    .map(({ passwordHash, ...rest }) => rest);
  ok(res, { users: rows, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) });
});

const moderateUser = asyncHandler(async (req, res) => {
  const { action } = moderateSchema.parse(req.body);
  const user = await collection('users').findById(req.params.id);
  if (!user) throw new HttpError(404, 'User not found');
  if (user._id === req.user._id) throw new HttpError(400, 'Cannot moderate yourself');
  const patch = {};
  if (action === 'ban') patch.status = 'banned';
  if (action === 'unban') patch.status = 'active';
  if (action === 'warn') patch.warnings = (user.warnings || 0) + 1;
  if (action === 'promote') patch.role = 'admin';
  if (action === 'demote') patch.role = 'student';
  const updated = await collection('users').updateById(user._id, patch);
  const { passwordHash, ...rest } = updated;
  await audit(req.user, `user.${action}`, { id: user._id });
  ok(res, { user: rest });
});

const auditLog = asyncHandler(async (req, res) => {
  const allLogs = await collection('auditLogs').all();
  const logs = allLogs
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 100);
  ok(res, { logs });
});

async function audit(actor, action, meta = {}) {
  await collection('auditLogs').insert({
    actorId: actor._id,
    actorName: actor.name,
    action,
    meta,
  });
}

module.exports = {
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  listUsers,
  moderateUser,
  auditLog,
  questionSchema,
  updateQuestionSchema,
  moderateSchema,
  listQuerySchema,
  listUsersQuerySchema,
};

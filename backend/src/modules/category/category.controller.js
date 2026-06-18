const { z } = require('zod');
const { collection } = require('../../config/db');
const { ok, asyncHandler, HttpError } = require('../../utils/http');

const createSchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(280).optional().default(''),
  icon: z.string().trim().max(8).optional().default(''),
  color: z.string().trim().max(20).optional().default('#6366F1'),
});

const updateSchema = createSchema.partial();

const list = asyncHandler(async (req, res) => {
  const cats = await collection('categories').find({ active: true });
  const questions = collection('questions');

  const enriched = await Promise.all(
    cats.map(async (c) => ({
      ...c,
      questionCount: await questions.count({ categoryId: c._id }),
    }))
  );

  enriched.sort((a, b) => a.name.localeCompare(b.name));
  ok(res, { categories: enriched });
});

const create = asyncHandler(async (req, res) => {
  const cats = collection('categories');
  const exists = await cats.findOne({ name: req.body.name });
  if (exists) throw new HttpError(409, 'Category already exists');
  const cat = await cats.insert({ ...req.body, active: true });
  ok(res, { category: cat }, 201);
});

const update = asyncHandler(async (req, res) => {
  const patch = updateSchema.parse(req.body);
  const updated = await collection('categories').updateById(req.params.id, patch);
  if (!updated) throw new HttpError(404, 'Category not found');
  ok(res, { category: updated });
});

const remove = asyncHandler(async (req, res) => {
  const updated = await collection('categories').updateById(req.params.id, { active: false });
  if (!updated) throw new HttpError(404, 'Category not found');
  ok(res, { category: updated });
});

module.exports = { list, create, update, remove, createSchema, updateSchema };

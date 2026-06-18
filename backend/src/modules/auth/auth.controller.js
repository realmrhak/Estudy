const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { collection } = require('../../config/db');
const { sign } = require('../../utils/token');
const { ok, asyncHandler, HttpError } = require('../../utils/http');
const env = require('../../config/env');

// Zod schemas — these are the source of truth for request shape.
// The validate middleware replaces req.body with the parsed output.
const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(6).max(128),
  role: z.enum(['student', 'admin']).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(128),
});

function publicUser(u) {
  if (!u) return null;
  const { passwordHash, warnings, ...rest } = u;
  return rest;
}

function issue(user) {
  const token = sign({ sub: user._id, role: user.role, email: user.email });
  return { token, user: publicUser(user) };
}

const register = asyncHandler(async (req, res) => {
  const users = collection('users');
  const email = req.body.email; // already normalized to lowercase by zod

  const exists = await users.findOne({ email });
  if (exists) throw new HttpError(409, 'Email is already registered');

  // env.bcryptRounds = 12 in production (set via BCRYPT_ROUNDS), 10 in dev for speed.
  const passwordHash = await bcrypt.hash(req.body.password, env.bcryptRounds);

  const userCount = await users.count();
  const isFirstUser = userCount === 0;
  // Only the very first user can request admin role; everyone else is a student.
  const role = req.body.role === 'admin' && isFirstUser ? 'admin' : 'student';

  const user = await users.insert({
    name: req.body.name,
    email,
    passwordHash,
    role,
    status: 'active',
    streak: 0,
    points: 0,
    warnings: 0,
    avatarColor: pickAvatarColor(),
  });

  ok(res, issue(user), 201);
});

const login = asyncHandler(async (req, res) => {
  const users = collection('users');
  const email = req.body.email;

  const user = await users.findOne({ email });
  // Use the same error message for both "no such user" and "wrong password"
  // so an attacker can't enumerate accounts by error message.
  if (!user) throw new HttpError(401, 'Invalid email or password');
  if (user.status === 'banned') throw new HttpError(403, 'Account is banned');

  const matched = await bcrypt.compare(req.body.password, user.passwordHash);
  if (!matched) throw new HttpError(401, 'Invalid email or password');

  ok(res, issue(user));
});

const me = asyncHandler(async (req, res) => {
  ok(res, { user: publicUser(req.user) });
});

function pickAvatarColor() {
  const palette = ['#6366F1', '#8B5CF6', '#F59E0B', '#EC4899', '#4F46E5', '#7C3AED'];
  return palette[Math.floor(Math.random() * palette.length)];
}

module.exports = { register, login, me, registerSchema, loginSchema };

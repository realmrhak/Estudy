const { z } = require('zod');
const { collection } = require('../../config/db');
const { ok, asyncHandler, HttpError } = require('../../utils/http');
const adaptive = require('../quiz/adaptive');

const createRoomSchema = z.object({
  categoryId: z.string().min(1),
  length: z.number().int().min(5).max(20).default(8),
  timePerQuestionSec: z.number().int().min(10).max(60).default(20),
});

const joinRoomSchema = z.object({
  code: z.string().length(6),
});

function generateCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += letters[Math.floor(Math.random() * letters.length)];
  return code;
}

function publicQuestion(q) {
  if (!q) return null;
  const { correctIndex, ...rest } = q;
  return rest;
}

function publicRoom(room) {
  return {
    _id: room._id,
    code: room.code,
    categoryId: room.categoryId,
    categoryName: room.categoryName,
    status: room.status,
    plannedLength: room.plannedLength,
    timePerQuestionSec: room.timePerQuestionSec,
    players: room.players,
    currentIndex: room.currentIndex,
    questionIds: room.questionIds,
    finishedAt: room.finishedAt,
  };
}

const createRoom = asyncHandler(async (req, res) => {
  const cat = await collection('categories').findById(req.body.categoryId);
  if (!cat) throw new HttpError(404, 'Category not found');
  const questions = await collection('questions').find({ categoryId: cat._id, active: true });
  if (questions.length < req.body.length)
    throw new HttpError(400, 'Not enough questions in this category');
  const shuffled = [...questions].sort(() => Math.random() - 0.5).slice(0, req.body.length);
  const code = generateCode();
  const room = await collection('multiplayerRooms').insert({
    code,
    hostId: req.user._id,
    categoryId: cat._id,
    categoryName: cat.name,
    plannedLength: req.body.length,
    timePerQuestionSec: req.body.timePerQuestionSec,
    status: 'waiting',
    currentIndex: -1,
    questionIds: shuffled.map((q) => q._id),
    players: [
      {
        userId: req.user._id,
        name: req.user.name,
        avatarColor: req.user.avatarColor,
        score: 0,
        correct: 0,
        wrong: 0,
        ready: true,
        isHost: true,
      },
    ],
    startedAt: null,
    finishedAt: null,
  });
  ok(res, { room: publicRoom(room) }, 201);
});

const joinRoom = asyncHandler(async (req, res) => {
  const room = await collection('multiplayerRooms').findOne({ code: req.body.code.toUpperCase() });
  if (!room) throw new HttpError(404, 'Room not found');
  if (room.status === 'completed') throw new HttpError(400, 'Match already finished');
  if (room.players.find((p) => p.userId === req.user._id)) {
    return ok(res, { room: publicRoom(room) });
  }
  if (room.players.length >= 4) throw new HttpError(400, 'Room is full');
  room.players.push({
    userId: req.user._id,
    name: req.user.name,
    avatarColor: req.user.avatarColor,
    score: 0,
    correct: 0,
    wrong: 0,
    ready: true,
    isHost: false,
  });
  const updated = await collection('multiplayerRooms').updateById(room._id, { players: room.players });
  ok(res, { room: publicRoom(updated) });
});

const getRoom = asyncHandler(async (req, res) => {
  const room = await collection('multiplayerRooms').findById(req.params.id);
  if (!room) throw new HttpError(404, 'Room not found');
  ok(res, { room: publicRoom(room) });
});

const startRoom = asyncHandler(async (req, res) => {
  const room = await collection('multiplayerRooms').findById(req.params.id);
  if (!room) throw new HttpError(404, 'Room not found');
  if (room.hostId !== req.user._id) throw new HttpError(403, 'Only host can start');
  if (room.status !== 'waiting') throw new HttpError(400, 'Already started');
  if (room.players.length < 1) throw new HttpError(400, 'Need at least 1 player');
  const firstQ = await collection('questions').findById(room.questionIds[0]);
  const updated = await collection('multiplayerRooms').updateById(room._id, {
    status: 'in_progress',
    startedAt: new Date().toISOString(),
    currentIndex: 0,
  });
  ok(res, { room: publicRoom(updated), question: publicQuestion(firstQ) });
});

const answerRoom = asyncHandler(async (req, res) => {
  const { selectedIndex, timeSpentSec } = req.body;
  const room = await collection('multiplayerRooms').findById(req.params.id);
  if (!room) throw new HttpError(404, 'Room not found');
  if (room.status !== 'in_progress') throw new HttpError(400, 'Match not running');
  const player = room.players.find((p) => p.userId === req.user._id);
  if (!player) throw new HttpError(403, 'Not in room');
  const qId = room.questionIds[room.currentIndex];
  const question = await collection('questions').findById(qId);
  if (!question) throw new HttpError(404, 'Question missing');

  if (!player.answers) player.answers = {};
  if (player.answers[qId]) {
    return ok(res, { room: publicRoom(room) });
  }
  const correct = selectedIndex === question.correctIndex;
  const earned = adaptive.scoreForQuestion({
    correct,
    difficulty: question.difficulty,
    timeSpentSec,
    timeLimitSec: room.timePerQuestionSec,
  });
  player.answers[qId] = { selectedIndex, correct, earned };
  player.score += earned;
  player.correct += correct ? 1 : 0;
  player.wrong += correct ? 0 : 1;

  let nextQuestion = null;
  let status = room.status;
  let currentIndex = room.currentIndex;
  let finishedAt = room.finishedAt;
  const everyoneAnswered = room.players.every((p) => p.answers && p.answers[qId]);
  if (everyoneAnswered) {
    if (currentIndex + 1 < room.questionIds.length) {
      currentIndex += 1;
      nextQuestion = await collection('questions').findById(room.questionIds[currentIndex]);
    } else {
      status = 'completed';
      finishedAt = new Date().toISOString();
    }
  }
  const updated = await collection('multiplayerRooms').updateById(room._id, {
    players: room.players,
    currentIndex,
    status,
    finishedAt,
  });
  ok(res, {
    room: publicRoom(updated),
    correct,
    earned,
    correctIndex: question.correctIndex,
    nextQuestion: publicQuestion(nextQuestion),
  });
});

module.exports = {
  createRoom,
  joinRoom,
  getRoom,
  startRoom,
  answerRoom,
  createRoomSchema,
  joinRoomSchema,
};

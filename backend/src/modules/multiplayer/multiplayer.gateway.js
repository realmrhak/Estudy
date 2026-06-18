const { verify } = require('../../utils/token');
const { collection } = require('../../config/db');

const ROOM_ID_RE = /^[a-f0-9]{24}$/i; // MongoDB ObjectId
const MAX_MSG_LEN = 240;

function attachMultiplayerGateway(io) {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Missing token'));
    try {
      const payload = verify(token);
      const user = await collection('users').findById(payload.sub);
      if (!user) return next(new Error('User not found'));
      if (user.status === 'banned') return next(new Error('Account banned'));
      socket.user = {
        _id: user._id,
        name: user.name,
        role: user.role,
        avatarColor: user.avatarColor,
      };
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('room:join', async ({ roomId } = {}) => {
      if (!isValidRoomId(roomId)) return;
      const room = await collection('multiplayerRooms').findById(roomId);
      if (!room) return;
      socket.join(`room:${roomId}`);
      io.to(`room:${roomId}`).emit('room:update', { room: stripRoom(room) });
    });

    socket.on('room:leave', ({ roomId } = {}) => {
      if (!isValidRoomId(roomId)) return;
      socket.leave(`room:${roomId}`);
    });

    socket.on('room:broadcast', async ({ roomId } = {}) => {
      if (!isValidRoomId(roomId)) return;
      const room = await collection('multiplayerRooms').findById(roomId);
      if (!room) return;
      io.to(`room:${roomId}`).emit('room:update', { room: stripRoom(room) });
    });

    socket.on('room:chat', ({ roomId, message } = {}) => {
      if (!isValidRoomId(roomId)) return;
      const safe = String(message || '').slice(0, MAX_MSG_LEN);
      if (!safe.trim()) return;
      io.to(`room:${roomId}`).emit('room:chat', {
        userId: socket.user._id,
        name: socket.user.name,
        message: safe,
        at: new Date().toISOString(),
      });
    });
  });
}

function isValidRoomId(id) {
  return typeof id === 'string' && ROOM_ID_RE.test(id);
}

function stripRoom(room) {
  return {
    _id: room._id,
    code: room.code,
    status: room.status,
    currentIndex: room.currentIndex,
    plannedLength: room.plannedLength,
    timePerQuestionSec: room.timePerQuestionSec,
    categoryName: room.categoryName,
    players: room.players,
    finishedAt: room.finishedAt,
  };
}

module.exports = { attachMultiplayerGateway };

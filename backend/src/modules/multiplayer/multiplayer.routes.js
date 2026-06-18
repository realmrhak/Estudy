const router = require('express').Router();
const { z } = require('zod');
const { authRequired } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const ctrl = require('./multiplayer.controller');

const answerSchema = z.object({
  selectedIndex: z.number().int().min(-1).max(20),
  timeSpentSec: z.number().min(0).max(600),
});

router.post('/', authRequired, validate(ctrl.createRoomSchema), ctrl.createRoom);
router.post('/join', authRequired, validate(ctrl.joinRoomSchema), ctrl.joinRoom);
router.get('/:id', authRequired, ctrl.getRoom);
router.post('/:id/start', authRequired, ctrl.startRoom);
router.post('/:id/answer', authRequired, validate(answerSchema), ctrl.answerRoom);

module.exports = router;

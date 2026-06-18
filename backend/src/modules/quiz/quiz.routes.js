const router = require('express').Router();
const { authRequired } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const ctrl = require('./quiz.controller');

router.post('/start', authRequired, validate(ctrl.startSchema), ctrl.start);
router.post('/answer', authRequired, validate(ctrl.answerSchema), ctrl.answer);
router.post('/skip', authRequired, validate(ctrl.skipSchema), ctrl.skip);
router.post('/:id/finish', authRequired, ctrl.finish);
router.get('/history/me', authRequired, ctrl.myHistory);
router.get('/:id', authRequired, ctrl.getAttempt);

module.exports = router;

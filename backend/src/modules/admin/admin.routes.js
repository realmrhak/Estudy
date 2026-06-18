const router = require('express').Router();
const { authRequired, requireRole } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const ctrl = require('./admin.controller');

// All admin routes require authentication + admin role.
router.use(authRequired, requireRole('admin'));

router.get('/questions', ctrl.listQuestions);
router.post('/questions', validate(ctrl.questionSchema), ctrl.createQuestion);
router.patch('/questions/:id', validate(ctrl.updateQuestionSchema), ctrl.updateQuestion);
router.delete('/questions/:id', ctrl.deleteQuestion);

router.get('/users', ctrl.listUsers);
router.post('/users/:id/moderate', validate(ctrl.moderateSchema), ctrl.moderateUser);

router.get('/audit', ctrl.auditLog);

module.exports = router;

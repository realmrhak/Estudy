const router = require('express').Router();
const { authRequired, requireRole } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const ctrl = require('./category.controller');

router.get('/', authRequired, ctrl.list);
router.post('/', authRequired, requireRole('admin'), validate(ctrl.createSchema), ctrl.create);
router.patch('/:id', authRequired, requireRole('admin'), validate(ctrl.updateSchema), ctrl.update);
router.delete('/:id', authRequired, requireRole('admin'), ctrl.remove);

module.exports = router;

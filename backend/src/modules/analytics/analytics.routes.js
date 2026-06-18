const router = require('express').Router();
const { authRequired, requireRole } = require('../../middleware/auth');
const ctrl = require('./analytics.controller');

router.get('/me', authRequired, ctrl.myDashboard);
router.get('/admin/overview', authRequired, requireRole('admin'), ctrl.adminOverview);

module.exports = router;

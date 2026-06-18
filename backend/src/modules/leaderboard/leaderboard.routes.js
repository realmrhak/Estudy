const router = require('express').Router();
const { authRequired } = require('../../middleware/auth');
const ctrl = require('./leaderboard.controller');

router.get('/', authRequired, ctrl.global);
router.get('/category/:categoryId', authRequired, ctrl.byCategory);

module.exports = router;

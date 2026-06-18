const router = require('express').Router();
const { validate } = require('../../middleware/validate');
const { authRequired } = require('../../middleware/auth');
const ctrl = require('./auth.controller');

router.post('/register', validate(ctrl.registerSchema), ctrl.register);
router.post('/login', validate(ctrl.loginSchema), ctrl.login);
router.get('/me', authRequired, ctrl.me);

module.exports = router;

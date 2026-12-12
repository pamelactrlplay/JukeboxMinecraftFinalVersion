const { Router } = require('express');
const AuthController = require('../controllers/authController');
const authenticate = require('../middlewares/authenticate');
const { authLimiter } = require('../middlewares/rateLimiters');
const { validateRegister, validateLogin } = require('../middlewares/validators');

const router = Router();

router.post('/register', authLimiter, validateRegister, AuthController.register);
router.post('/login', authLimiter, validateLogin, AuthController.login);
router.post('/logout', AuthController.logout);
router.get('/me', authenticate, AuthController.me);

module.exports = router;

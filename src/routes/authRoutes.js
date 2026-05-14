const { Router } = require('express');

const authController = require('../controllers/authController');
const validateRequest = require('../middlewares/validateRequest');
const { authenticate } = require('../middlewares/authMiddleware');
const { registerSchema, loginSchema } = require('../validations/authValidation');

const router = Router();

router.post('/register', validateRequest(registerSchema), authController.register);
router.post('/login', validateRequest(loginSchema), authController.login);
router.get('/me', authenticate, authController.profile);

module.exports = router;

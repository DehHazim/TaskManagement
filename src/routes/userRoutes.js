const { Router } = require('express');

const userController = require('../controllers/userController');
const validateRequest = require('../middlewares/validateRequest');
const { authenticate, authorize } = require('../middlewares/authMiddleware');
const { updateUserSchema, userIdSchema } = require('../validations/userValidation');

const router = Router();

router.use(authenticate);
router.use(authorize('admin'));

router.get('/', userController.listUsers);
router.get('/:id', validateRequest(userIdSchema), userController.getUser);
router.patch('/:id', validateRequest(updateUserSchema), userController.updateUser);
router.delete('/:id', validateRequest(userIdSchema), userController.deleteUser);

module.exports = router;

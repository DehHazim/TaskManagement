const { Router } = require('express');

const taskController = require('../controllers/taskController');
const validateRequest = require('../middlewares/validateRequest');
const { authenticate } = require('../middlewares/authMiddleware');
const {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
  taskQuerySchema
} = require('../validations/taskValidation');

const router = Router();

router.use(authenticate);

router.get('/', validateRequest(taskQuerySchema), taskController.listTasks);
router.post('/', validateRequest(createTaskSchema), taskController.createTask);
router.get('/:id', validateRequest(taskIdSchema), taskController.getTask);
router.patch('/:id', validateRequest(updateTaskSchema), taskController.updateTask);
router.delete('/:id', validateRequest(taskIdSchema), taskController.deleteTask);

module.exports = router;

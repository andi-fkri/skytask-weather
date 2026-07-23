import { Router } from 'express';
import { getTasks, createTask, updateTask, deleteTask } from '../controllers/taskController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { validateCreateTask } from '../middlewares/validationMiddleware';

const router = Router();

// Protect all task routes with auth middleware
router.use(authMiddleware);

router.get('/', getTasks);
router.post('/', validateCreateTask, createTask);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);

export default router;

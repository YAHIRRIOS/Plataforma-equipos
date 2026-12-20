import { Router } from 'express';
import { verifyToken } from '../../auth/validateToken.js';
import { taskController } from '../../Components/taskComponent.js';
import { validateTask } from '../../validators/validateTask.js';

export const taskRouter = Router();

taskRouter.post('/:classId/tasks', verifyToken, validateTask, taskController.createTask);

export default taskRouter;
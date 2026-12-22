import { Router } from 'express';
import { verifyToken } from '../../auth/validateToken.js';
import { taskController } from '../../Components/taskComponent.js';
import {
  validateTask,
  validateClassParam,
  validateSubmitTask,
  validateSubmissionParams,
  validateGradeSubmission
} from '../../validators/validateTask.js';
import { uploadTaskSubmission } from '../../Storage/config/multerTasks.js';

export const taskRouter = Router();

// Crear tarea (solo owner)
taskRouter.post('/:classId/tasks', verifyToken, validateTask, taskController.createTask);

// Listar tareas de una clase sin entregas (owner y students)
taskRouter.get('/:classId/tasks', verifyToken, validateClassParam, taskController.getAllTasksByClass);

// Entregar archivo de tarea (solo student)
taskRouter.post('/:classId/tasks/:taskId/submit', verifyToken, validateSubmitTask, uploadTaskSubmission, taskController.submitTask);

// Ver todas las entregas de una tarea (solo owner)
taskRouter.get('/:classId/tasks/:taskId/submissions', verifyToken, validateSubmitTask, taskController.getTaskSubmissions);

// Ver mi propia entrega y calificación (solo student)
taskRouter.get('/:classId/tasks/:taskId/my-submission', verifyToken, validateSubmitTask, taskController.getMySubmission);

// Asignar calificación a la entrega de un estudiante (solo owner)
taskRouter.patch('/:classId/tasks/:taskId/submissions/:studentId/grade', verifyToken, validateGradeSubmission, taskController.gradeSubmission);

// Descargar/ver archivo de una entrega de forma protegida (solo owner o el propio student)
taskRouter.get('/:classId/tasks/:taskId/submissions/:studentId/file', verifyToken, validateSubmissionParams, taskController.getSubmissionFile);

export default taskRouter;
import { repositories as repoClases, models } from "../DB/index.js";
import { TaskService } from "../Services/taskService.js";
import { TaskController } from "../Modules/tasks/controller.js";
import { MulterProvider } from "../Storage/multerProvider.js";


const taskRepository = new repoClases.taskRepo(models.taskModel)
const classRepository = new repoClases.classRepo(models.classModel)
const taskService = new TaskService(taskRepository, classRepository)
const storageProvider = new MulterProvider('tasks', { isPrivate: true })

export const taskController = new TaskController(taskService, storageProvider)



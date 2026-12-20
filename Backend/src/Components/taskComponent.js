import { repositories as repoClases, models } from "../DB/index.js";
import { TaskService } from "../Services/taskService.js";
import { TaskController } from "../Modules/tasks/controller.js";


const taskRepository = new repoClases.classRepo(models.taskModel)
const classRepository = new repoClases.classRepo(models.classModel)
const taskService = new TaskService(taskRepository, classRepository)

export const taskController = new TaskController(taskService)



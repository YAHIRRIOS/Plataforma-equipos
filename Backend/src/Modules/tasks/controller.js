
export class TaskController {
    constructor(taskService) {
        this.taskService = taskService;
    }
    createTask = async (req, res) => {
        try {
            const ownerId = req.user.id
            const classId = req.params.classId
            const data = req.body

            const taskCreated = await this.taskService.createTask(data, ownerId, classId);

            return res.status(201).json({ message: 'Tarea creada correctamente' })

        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}
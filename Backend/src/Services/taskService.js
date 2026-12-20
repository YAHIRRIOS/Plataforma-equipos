
export class TaskService {
    constructor(taskRepository, classRepository) {
        this.taskRepository = taskRepository
        this.classRepository = classRepository
    }

    async createTask(data, ownerId, classId) {
        const { title, files = [], due_date } = data

        const ownClass = await this.classRepository.ownClass(ownerId, classId)

        if (!ownClass) {
            throw new Error('No tienes permiso para publicar tareas')
        }
        if (typeof title !== 'string') {
            throw new Error("El tipo de dato es invalido")
        }
        if (title.trim().length === 0) {
            throw new Error('El titulo es requerido')
        }

        if (!Array.isArray(files)) {
            throw new Error("Los archivos deben ser un arreglo");
        }

        if (!files.every(file => typeof file === "string")) {
            throw new Error("Los archivos deben contener URLs o paths válidos");
        }
        if (files.length > 5) {
            throw new Error('No se pueden subir mas de 5 archivos')
        }

        if (!due_date || isNaN(new Date(due_date).getTime())) {
            throw new Error("La fecha de entrega es inválida");
        }

        const dueDate = new Date(due_date);

        if (dueDate <= new Date()) {
            throw new Error("La fecha de entrega debe ser futura");
        }

        const taskData = {
            ...data,
            title: title.trim(),
            files,
            class: classId,
            created_by: ownerId
        }

        return await this.taskRepository.create(taskData)
    }
}
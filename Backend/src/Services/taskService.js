
import path from 'node:path'
import fs from 'node:fs/promises'
import { PRIVATE_TASKS_UPLOAD_PATH } from '../Storage/config/multerTasks.js'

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

        return await this.taskRepository.createTask(taskData)
    }

    async getTasksByClass(classId, userId) {
        const isStudent = await this.classRepository.isStudent(classId, userId)
        const isOwner = await this.classRepository.ownClass(userId, classId)
        if (!isStudent && !isOwner) {
            throw new Error('No tienes permiso para ver las tareas de esta clase')
        }
        return await this.taskRepository.findByClass(classId)
    }

    async submitTask(taskId, classId, studentId, fileData) {
        if (!fileData?.filename) {
            throw new Error('Debes subir un archivo para entregar la tarea')
        }

        const isStudent = await this.classRepository.isStudent(classId, studentId)
        if (!isStudent) {
            throw new Error('No eres estudiante de esta clase')
        }

        const task = await this.taskRepository.findById(taskId)
        if (!task) {
            throw new Error('La tarea no existe')
        }

        if (task.class.toString() !== classId.toString()) {
            throw new Error('La tarea no pertenece a esta clase')
        }

        if (task.is_closed) {
            throw new Error('La tarea está cerrada y no acepta más entregas')
        }

        const alreadySubmitted = task.submissions.some(
            (sub) => sub.student.toString() === studentId.toString()
        )
        if (alreadySubmitted) {
            throw new Error('Ya entregaste esta tarea')
        }

        const submission = {
            student: studentId,
            file: fileData.filename,
            original_name: fileData.originalName,
            grade: null
        }

        await this.taskRepository.addSubmission(taskId, submission)

        return {
            fileUrl: `/class/${classId}/tasks/${taskId}/submissions/${studentId}/file`,
            original_name: submission.original_name,
            grade: submission.grade
        }
    }

    async getTaskSubmissions(classId, taskId, ownerId) {
        const isOwner = await this.classRepository.ownClass(ownerId, classId)
        if (!isOwner) {
            throw new Error('Solo el propietario de la clase puede ver las entregas')
        }

        const task = await this.taskRepository.findByIdWithSubmissions(taskId)
        if (!task) {
            throw new Error('La tarea no existe')
        }

        if (task.class.toString() !== classId.toString()) {
            throw new Error('La tarea no pertenece a esta clase')
        }

        return task.submissions.map((sub) => {
            const studentId = sub.student?._id ? sub.student._id.toString() : sub.student.toString()
            return {
                student: sub.student,
                original_name: sub.original_name,
                grade: sub.grade,
                submitted_at: sub.submitted_at,
                fileUrl: `/class/${classId}/tasks/${taskId}/submissions/${studentId}/file`
            }
        })
    }

    async getMySubmission(classId, taskId, studentId) {
        const isStudent = await this.classRepository.isStudent(classId, studentId)
        if (!isStudent) {
            throw new Error('No eres estudiante de esta clase')
        }

        const task = await this.taskRepository.findById(taskId)
        if (!task) {
            throw new Error('La tarea no existe')
        }

        if (task.class.toString() !== classId.toString()) {
            throw new Error('La tarea no pertenece a esta clase')
        }

        const mySub = task.submissions.find(
            (sub) => sub.student.toString() === studentId.toString()
        )

        if (!mySub) return null

        return {
            student: mySub.student,
            original_name: mySub.original_name,
            grade: mySub.grade,
            submitted_at: mySub.submitted_at,
            fileUrl: `/class/${classId}/tasks/${taskId}/submissions/${studentId}/file`
        }
    }

    async gradeSubmission(classId, taskId, studentId, ownerId, grade) {
        const isOwner = await this.classRepository.ownClass(ownerId, classId)
        if (!isOwner) {
            throw new Error('Solo el propietario de la clase puede asignar calificaciones')
        }

        const numericGrade = Number(grade)
        if (typeof grade === 'boolean' || Number.isNaN(numericGrade) || numericGrade < 0 || numericGrade > 100) {
            throw new Error('La calificación debe ser un número entre 0 y 100')
        }

        const task = await this.taskRepository.findById(taskId)
        if (!task) {
            throw new Error('La tarea no existe')
        }

        if (task.class.toString() !== classId.toString()) {
            throw new Error('La tarea no pertenece a esta clase')
        }

        const hasSubmission = task.submissions.some(
            (sub) => sub.student.toString() === studentId.toString()
        )
        if (!hasSubmission) {
            throw new Error('El estudiante no ha entregado esta tarea')
        }

        const updatedTask = await this.taskRepository.gradeSubmission(taskId, studentId, numericGrade)
        const updatedSub = updatedTask.submissions.find(
            (sub) => (sub.student?._id ? sub.student._id.toString() : sub.student.toString()) === studentId.toString()
        )

        return {
            student: updatedSub.student,
            original_name: updatedSub.original_name,
            grade: updatedSub.grade,
            submitted_at: updatedSub.submitted_at,
            fileUrl: `/class/${classId}/tasks/${taskId}/submissions/${studentId}/file`
        }
    }

    async getSubmissionFile(classId, taskId, targetStudentId, requesterId) {
        const isOwner = await this.classRepository.ownClass(requesterId, classId)
        const isTargetStudent =
            requesterId.toString() === targetStudentId.toString() &&
            await this.classRepository.isStudent(classId, requesterId)

        if (!isOwner && !isTargetStudent) {
            throw new Error('No tienes permiso para acceder a este archivo')
        }

        const task = await this.taskRepository.findById(taskId)
        if (!task) {
            throw new Error('La tarea no existe')
        }

        if (task.class.toString() !== classId.toString()) {
            throw new Error('La tarea no pertenece a esta clase')
        }

        const submission = task.submissions.find(
            (sub) => sub.student.toString() === targetStudentId.toString()
        )
        if (!submission) {
            throw new Error('No existe una entrega de este estudiante para esta tarea')
        }

        const safeFileName = path.basename(submission.file)
        const filePath = path.join(PRIVATE_TASKS_UPLOAD_PATH, safeFileName)

        try {
            await fs.access(filePath)
        } catch {
            throw new Error('El archivo de la entrega no se encontró en el servidor')
        }

        return {
            filePath,
            originalName: submission.original_name || safeFileName
        }
    }
}
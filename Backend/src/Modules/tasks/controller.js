
import fs from 'node:fs/promises';

export class TaskController {
    constructor(taskService, storageProvider) {
        this.taskService = taskService;
        this.storageProvider = storageProvider;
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
    getAllTasksByClass = async (req, res) => {
        try {
            const classId = req.params.classId
            const studenId = req.user.id

            const tasks = await this.taskService.getTasksByClass(classId, studenId)

            return res.status(200).json({ tasks })
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    submitTask = async (req, res) => {
        try {
            const { classId, taskId } = req.params;
            const studentId = req.user.id;

            if (!req.file) {
                return res.status(400).json({ error: 'Debes subir un archivo para entregar la tarea' });
            }

            const uploadedFile = await this.storageProvider.upload(req.file);

            const submission = await this.taskService.submitTask(taskId, classId, studentId, {
                filename: uploadedFile.filename,
                originalName: req.file.originalname
            });

            return res.status(201).json({
                message: 'Tarea entregada correctamente',
                submission
            });
        } catch (error) {
            if (req.file?.path) {
                await fs.unlink(req.file.path).catch(() => {});
            }
            return res.status(400).json({ error: error.message });
        }
    }

    getTaskSubmissions = async (req, res) => {
        try {
            const { classId, taskId } = req.params;
            const ownerId = req.user.id;

            const submissions = await this.taskService.getTaskSubmissions(classId, taskId, ownerId);
            return res.status(200).json({ submissions });
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    getMySubmission = async (req, res) => {
        try {
            const { classId, taskId } = req.params;
            const studentId = req.user.id;

            const submission = await this.taskService.getMySubmission(classId, taskId, studentId);
            return res.status(200).json({ submission });
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    gradeSubmission = async (req, res) => {
        try {
            const { classId, taskId, studentId } = req.params;
            const ownerId = req.user.id;
            const { grade } = req.body;

            const submission = await this.taskService.gradeSubmission(
                classId,
                taskId,
                studentId,
                ownerId,
                grade
            );

            return res.status(200).json({
                message: 'Calificación asignada correctamente',
                submission
            });
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    getSubmissionFile = async (req, res) => {
        try {
            const { classId, taskId, studentId } = req.params;
            const requesterId = req.user.id;

            const { filePath, originalName } = await this.taskService.getSubmissionFile(
                classId,
                taskId,
                studentId,
                requesterId
            );

            const safeOriginalName = originalName.replace(/["\r\n]/g, '_');
            res.setHeader('Content-Disposition', `inline; filename="${safeOriginalName}"`);
            return res.sendFile(filePath);
        } catch (error) {
            return res.status(403).json({ error: error.message });
        }
    }
}
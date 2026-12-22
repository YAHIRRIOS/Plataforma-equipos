import mongoose from 'mongoose';

export class TaskRepository {
    constructor(taskModel) {
        this.taskModel = taskModel;
    }
    async createTask(data) {
        return await this.taskModel.create(data);
    }
    async findByClass(classId) {
        return await this.taskModel
            .find({ class: classId })
            .select('-submissions')
            .populate('created_by', 'name email')
    }
    async findById(taskId) {
        return await this.taskModel.findById(taskId)
    }
    async findByIdWithSubmissions(taskId) {
        return await this.taskModel
            .findById(taskId)
            .populate('submissions.student', 'name email')
    }
    async addSubmission(taskId, submission) {
        return await this.taskModel.findByIdAndUpdate(
            taskId,
            {
                $push: {
                    submissions: submission
                }
            },
            { new: true }
        )
    }
    async gradeSubmission(taskId, studentId, grade) {
        return await this.taskModel
            .findOneAndUpdate(
                { _id: taskId, 'submissions.student': studentId },
                { $set: { 'submissions.$.grade': grade } },
                { new: true, runValidators: true }
            )
            .populate('submissions.student', 'name email')
    }

}
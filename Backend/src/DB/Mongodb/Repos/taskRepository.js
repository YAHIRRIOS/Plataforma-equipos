import mongoose from 'mongoose';

export class TaskRepository {
    constructor(taskModel) {
        this.taskModel = taskModel;
    }
    async createTask(data) {
        return await this.taskModel.create(data);
    }

}
import { defineStore } from 'pinia';
import { createTask, getTasksByClass, getTaskSubmissions, getMySubmission, gradeSubmission, getSubmissionFile } from '../api/tasks.js'

export const useTaskStore = defineStore('task', {
    state: () => ({
        tasks: [],
        submissions: [],
        mySubmition: null,
        error: null,
        loading: false
    }),
    actions: {

        async creteOneTask(classId, taskData) {
            this.error = null
            this.loading = true
            try {
                const newTask = await createTask(classId, taskData)
                if (newTask) this.tasks.push(newTask)
                return true
            } catch (e) {
                this.error = e.response?.data?.error || e.response?.data?.message || "Error al crear la tarea"
                return false
            } finally {
                this.loading = false
            }
        }


    }

});
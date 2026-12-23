import { apiCreateClass, apigetClasses, apiJoinClass } from "@/api/class";
import { defineStore } from "pinia";

export const useClassStore = defineStore('class', {
    state: () => ({
        classes: [],
        error: null,
        loading: false
    }),
    actions: {
        async getClasses() {
            this.error = null
            this.loading = true
            try {
                const res = await apigetClasses()
                console.log("Clases desde getClasses", res)
                this.classes = res.data.ownerClasses
                return true
            } catch (e) {
                this.error = e.response?.data?.error || 'Error al cargar las clases'
                return false
            } finally {
                this.loading = false
            }
        },
        async createClass(classData) {
            this.error = null
            this.loading = true
            try {
                const res = await apiCreateClass(classData)
                const newClass = res.data.ownerClasses?.[0]
                if (newClass) this.classes.push(newClass)

                return true
            } catch (e) {
                this.error = e.response?.data?.error || e.response?.data?.message || 'Error al crear la clase'
                return false
            } finally {
                this.loading = false
            }
        },

        async addStudentToClass(classData) {
            this.error = null
            this.loading = true
            try {
                const res = await apiJoinClass(classData)

                console.log(res.data.message ?? 'No llego mensaje')
                return true
            } catch (e) {
                console.log('Error desde el store:', e)
                this.error = e.response?.data?.message || e.response?.data?.error || 'Error al unirse a la clase'
                return false
            } finally {
                this.loading = false
            }
        }
    }
})
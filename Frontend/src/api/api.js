import axios from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { useToastStore } from '@/stores/toastStore'

export const api = axios.create({
    baseURL: import.meta.env.VITE_URL_API,
    withCredentials: true
})

const TOKEN_ERROR_MESSAGES = new Set([
    'Token no enviado',
    'Token expirado',
    'Token inválido'
])

export const setupAuthInterceptor = (router) => {
    api.interceptors.response.use(
        (response) => response,
        (error) => {
            const status = error.response?.status
            const errorMsg = error.response?.data?.error

            const isTokenError =
                status === 401 ||
                (status === 403 && TOKEN_ERROR_MESSAGES.has(errorMsg))

            if (isTokenError) {
                const authStore = useAuthStore()
                const wasAuthenticated = !!authStore.user

                authStore.clearSession()

                if (wasAuthenticated && router.currentRoute.value.path !== '/login') {
                    const toastStore = useToastStore()
                    toastStore.warning('Tu sesión ha expirado. Inicia sesión nuevamente.')
                    router.replace('/login')
                }
            }

            return Promise.reject(error)
        }
    )
}

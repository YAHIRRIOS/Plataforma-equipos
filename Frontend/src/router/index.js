import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', name: 'login', component: () => import('@/modules/auth/views/loginView.vue'), meta: { requiresGuest: true } },
    { path: '/register', name: 'register', component: () => import('@/modules/auth/views/registerView.vue'), meta: { requiresGuest: true } },
    { path: '/sendCode', name: 'sendCode', component: () => import('@/modules/user/views/sendCode.vue'), meta: { requiresGuest: true } },
    { path: '/recoveryPassword', name: 'recoveryPassword', component: () => import('@/modules/user/views/resetPassword.vue'), meta: { requiresGuest: true } },

    {
      path: '/', name: 'dashboard', component: () => import('@/modules/user/views/usersMain.vue'), meta: { requiresAuth: true }, children: [
        { path: '', name: 'Dasboard-home', component: () => import('@/modules/user/views/dashboardHome.vue') },
        { path: 'classes/create', name: 'classes-create', component: () => import('@/modules/class/views/CreateClass.vue') },
        { path: 'classes/join', name: 'classes-join', component: () => import('@/modules/class/views/JoinClass.vue') },
        {
          path: 'classes/Details/:id', component: () => import('@/modules/class/views/ClassDetails.vue'),
          children: [
            { path: '', name: 'Details', component: () => import('@/modules/class/views/ClassHome.vue') },
            { path: 'tasks', name: 'classTasks', component: () => import('@/modules/tasks/ClassTasks.vue') },
            { path: 'members', name: 'classMembers', component: () => import('@/modules/class/views/ClassMembers.vue') }
          ]
        },
        { path: 'users/perfil', name: 'perfil', component: () => import('@/modules/user/views/profileUser.vue') }
      ]
    }
  ]

})

// Guard global
router.beforeEach(async (to) => {
  const auth = useAuthStore()
  // Verifica sesión al cargar por primera vez o al navegar a rutas protegidas
  if (!auth.checked || to.meta.requiresAuth) {
    await auth.verify()
  }
  // Depende la ruta entonces decido qué puede o no ver el usuario
  if (to.meta.requiresAuth && !auth.user) return '/login'
  if (to.meta.requiresGuest && auth.user) return '/dashboard'
})

export default router


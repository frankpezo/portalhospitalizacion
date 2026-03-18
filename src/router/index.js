import { createRouter, createWebHistory } from 'vue-router'
import AppLayoutAdmin from '@/components/admin/AppLayoutAdmin.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login',
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/loginView.vue'),
      meta: { public: true },
    },
    {
      path: '/admin',
      redirect: '/admin/inicio',
      component: AppLayoutAdmin,
      meta: { requiresAuth: true, role: 'ADMIN' },
      children: [
        {
          path: 'inicio',
          name: 'admin-inicio',
          component: () => import('@/views/admin/inicioView.vue'),
        },
      ],
    },
    {
      path: '/medicos',
      redirect: '/medicos/inicio',
      meta: { requiresAuth: true, role: 'MEDICO' },
      children: [
        {
          path: 'inicio',
          name: 'medico-inicio',
          component: () => import('@/views/medicos/inicioView.vue'),
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/login',
    },
  ],
})

export default router

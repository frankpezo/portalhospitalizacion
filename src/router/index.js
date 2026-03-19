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
        //Ingreso - Admisión
        {
          path: 'activar_hospitalizacion',
          name: 'activar_hospitalizacion',
          component: () => import('@/views/admin/activarHospitalizacionView.vue'),
        },
        {
          path: 'preinternamiento',
          name: 'preinternamiento',
          component: () => import('@/views/admin/preInternamientoView.vue'),
        },
        {
          path: 'internar',
          name: 'internar',
          component: () => import('@/views/admin/internarView.vue'),
        },
        {
          path: 'editarinternamiento',
          name: 'editarinternamiento',
          component: () => import('@/views/admin/editarInternamientoView.vue'),
        },
        //Gestión clínica - estancia
        {
          path: 'diagnosticofinal',
          name: 'diagnosticofinal',
          component: () => import('@/views/admin/diagnosticoFinalView.vue'),
        },
        //Facturación - cuentas
        {
          path: 'notascargoabono',
          name: 'notascargoabono',
          component: () => import('@/views/admin/notaCargoAbonoView.vue'),
        },
        {
          path: 'cuentasexcesos',
          name: 'cuentasexcesos',
          component: () => import('@/views/admin/ctaExcesosView.vue'),
        },
        {
          path: 'ordenpagocuentas',
          name: 'ordenpagocuentas',
          component: () => import('@/views/admin/ordenPagoCtatView.vue'),
        },
        {
          path: 'ordenpagointerno',
          name: 'ordenpagointerno',
          component: () => import('@/views/admin/ordenPagoIntView.vue'),
        },
        //Altas del paciente
        {
          path: 'programaraltas',
          name: 'programaraltas',
          component: () => import('@/views/admin/programarAltasView.vue'),
        },
        {
          path: 'altas',
          name: 'altas',
          component: () => import('@/views/admin/altasView.vue'),
        },
        {
          path: 'reimprimiraltas',
          name: 'reimprimiraltas',
          component: () => import('@/views/admin/reimprimirAltasView.vue'),
        },

        //Documentos y utilidades
        {
          path: 'reimprimir_internamiento',
          name: 'reimprimir_internamiento',
          component: () => import('@/views/admin/reimprimirInternamientoView.vue'),
        },
        {
          path: 'anular_notas',
          name: 'anular_notas',
          component: () => import('@/views/admin/anularNotasView.vue'),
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

import { createRouter, createWebHistory } from 'vue-router'
import AppLayoutAdmin from '@/components/admin/AppLayoutAdmin.vue'
import { loginStore } from '@/stores/login.store'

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
          meta: { accessId: 391 },
        },
        {
          path: 'pre_internamiento',
          name: 'pre_internamiento',
          component: () => import('@/views/admin/preInternamientoView.vue'),
          meta: { accessId: 992 },
        },
        {
          path: 'internar',
          name: 'internar',
          component: () => import('@/views/admin/internarView.vue'),
          meta: { accessId: 299 },
        },
        {
          path: 'editar_internamiento',
          name: 'editar_internamiento',
          component: () => import('@/views/admin/editarInternamientoView.vue'),
          meta: { accessId: 300 },
        },
        //Gestión clínica - estancia
        {
          path: 'diagnostico_final',
          name: 'diagnostico_final',
          component: () => import('@/views/admin/diagnosticoFinalView.vue'),
          meta: { accessId: 389 },
        },
        //Facturación - cuentas
        {
          path: 'notas_cargo_abono',
          name: 'notas_cargo_abono',
          component: () => import('@/views/admin/notaCargoAbonoView.vue'),
          meta: { accessId: 400 },
        },
        {
          path: 'cuentas_excesos',
          name: 'cuentas_excesos',
          component: () => import('@/views/admin/ctaExcesosView.vue'),
          meta: { accessId: 395 },
        },
        {
          path: 'orden_pago_cuentas',
          name: 'orden_pago_cuentas',
          component: () => import('@/views/admin/ordenPagoCtatView.vue'),
          meta: { accessId: 404 },
        },
        {
          path: 'orden_pago_interno',
          name: 'orden_pago_interno',
          component: () => import('@/views/admin/ordenPagoIntView.vue'),
          meta: { accessId: 392 },
        },
        //Altas del paciente
        {
          path: 'programar_altas',
          name: 'programar_altas',
          component: () => import('@/views/admin/programarAltasView.vue'),
          meta: { accessId: 307 },
        },
        {
          path: 'altas',
          name: 'altas',
          component: () => import('@/views/admin/altasView.vue'),
          meta: { accessId: 301 },
        },
        {
          path: 'reimprimir_altas',
          name: 'reimprimir_altas',
          component: () => import('@/views/admin/reimprimirAltasView.vue'),
          meta: { accessId: 635 },
        },

        //Documentos y utilidades
        {
          path: 'reimprimir_internamiento',
          name: 'reimprimir_internamiento',
          component: () => import('@/views/admin/reimprimirInternamientoView.vue'),
          meta: { accessId: 396 },
        },
        {
          path: 'anular_notas',
          name: 'anular_notas',
          component: () => import('@/views/admin/anularNotasView.vue'),
          meta: { accessId: 536 },
        },
      ],
    },
    /*   {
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
    }, */
    {
      path: '/:pathMatch(.*)*',
      redirect: '/login',
    },
  ],
})

router.beforeEach(async (to) => {
  const authStore = loginStore()
  authStore.hydrateUser()

  if (to.meta?.public) return true
  if (to.meta?.requiresAuth && !authStore.user) return { name: 'login' }

  const accessId = to.meta?.accessId
  if (accessId) {
    if (!authStore.accessIds.length) {
      try {
        await authStore.loadContext(authStore.areaId)
      } catch {
        authStore.logout()
        return { name: 'login' }
      }
    }
    if (!authStore.hasAccess(accessId)) return { name: 'admin-inicio' }
  }
  return true
})

export default router

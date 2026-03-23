<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { loginStore } from '@/stores/login.store'

defineProps({ open: Boolean, collapsed: Boolean })
const emit = defineEmits(['close', 'toggleCollapsed'])
const route = useRoute()
const authStore = loginStore()

const STORAGE_KEY = 'adminSidebarSelectedOption'

const getStoredOption = () => {
  if (typeof window === 'undefined') return 'inicio'
  return localStorage.getItem(STORAGE_KEY) || 'inicio'
}

const selectedOption = ref(getStoredOption())
const menuOpen = reactive({
  ingreso: true,
  gestion: false,
  facturacion: false,
  alta: false,
  documentos: false,
})

const optionToMenuMap = {
  // Ingreso - admisión
  inicio: 'inicio',
  activar_hospitalizacion: 'ingreso',
  pre_internamiento: 'ingreso',
  internar: 'ingreso',
  editar_internamiento: 'ingreso',
  // Gestión clínica - estancia
  diagnostico_final: 'gestion',
  // Facturación - cuentas
  notas_cargo_abono: 'facturacion',
  cuentas_excesos: 'facturacion',
  orden_pago_cuentas: 'facturacion',
  orden_pago_interno: 'facturacion',
  // Altas del paciente
  programar_altas: 'alta',
  altas: 'alta',
  reimprimir_altas: 'alta',
  // Documentos y utilidades
  reimprimir_internamiento: 'documentos',
  anular_notas: 'documentos',
}

const toggleMenu = (key) => {
  const nextValue = !menuOpen[key]
  Object.keys(menuOpen).forEach((menuKey) => {
    menuOpen[menuKey] = menuKey === key ? nextValue : false
  })
}

const selectOption = (optionKey) => {
  selectedOption.value = optionKey
  emit('close')
}

const canActivarHospitalizacion = computed(() => authStore.hasAccess(391))
const canPreInternamiento = computed(() => authStore.hasAccess(992))
const canInternar = computed(() => authStore.hasAccess(299))
const canEditarInternamiento = computed(() => authStore.hasAccess(300))
const hasIngresoOptions = computed(
  () =>
    canActivarHospitalizacion.value ||
    canPreInternamiento.value ||
    canInternar.value ||
    canEditarInternamiento.value,
)

const canDiagnosticoFinal = computed(() => authStore.hasAccess(389))

const canNotasCargoAbono = computed(() => authStore.hasAccess(400))
const canCuentasExcesos = computed(() => authStore.hasAccess(395))
const canOrdenPagoCuentas = computed(() => authStore.hasAccess(404))
const canOrdenPagoInterno = computed(() => authStore.hasAccess(392))
const hasFacturacionOptions = computed(
  () =>
    canNotasCargoAbono.value ||
    canCuentasExcesos.value ||
    canOrdenPagoCuentas.value ||
    canOrdenPagoInterno.value,
)

const canProgramarAltas = computed(() => authStore.hasAccess(307))
const canAltas = computed(() => authStore.hasAccess(301))
const canReimprimirAltas = computed(() => authStore.hasAccess(635))
const hasAltaOptions = computed(
  () => canProgramarAltas.value || canAltas.value || canReimprimirAltas.value,
)

const canReimprimirInternamiento = computed(() => authStore.hasAccess(396))
const canAnularNotas = computed(() => authStore.hasAccess(536))
const hasDocumentosOptions = computed(
  () => canReimprimirInternamiento.value || canAnularNotas.value,
)

watch(
  () => route.path,
  (path) => {
    const routeName = path.replace('/admin/', '')
    if (optionToMenuMap[routeName]) {
      selectedOption.value = routeName
    }
  },
  { immediate: true },
)

watch(
  selectedOption,
  (option) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, option)
    }

    const parentMenu = optionToMenuMap[option]
    if (!parentMenu) return

    Object.keys(menuOpen).forEach((menuKey) => {
      menuOpen[menuKey] = menuKey === parentMenu
    })
  },
  { immediate: true },
)
</script>

<template>
  <aside
    class="fixed md:static inset-y-0 left-0 z-40 bg-[#78C7CB] border-r border-white/30 transform transition-all duration-300 ease-in-out"
    :class="[
      open ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
      collapsed ? 'md:w-20 lg:w-20 w-64' : 'w-64 md:w-64 lg:w-72',
    ]"
  >
    <!-- BRAND / HEADER -->
    <div
      :class="[
        'h-16 flex items-center mb-8 relative',
        collapsed ? 'justify-center px-2' : 'pl-6 pr-2',
      ]"
    >
      <!-- TEXTO SOLO CUANDO ESTA ABIERTO -->
      <!-- LOGO SOLO CUANDO ESTA ABIERTO -->
      <img
        v-if="!collapsed"
        src="@/assets/logo/logoblanco.png"
        alt="WISAR Salud"
        class="h-16 object-contain"
      />

      <!-- BOTON -->
      <button
        @click="emit('toggleCollapsed')"
        :class="[
          'p-2 rounded-lg transition',
          collapsed
            ? 'mx-auto hover:bg-white/20'
            : 'absolute right-1 top-1/2 -translate-y-1/2 hover:bg-white/20',
        ]"
      >
        <!--  HAMBURGUESA (cuando está colapsado) -->
        <svg v-if="collapsed" class="w-6 h-6 text-[#0E4A4E]" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 6h16M4 12h16M4 18h16"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>

        <!--X (cuando está abierto) -->
        <svg v-else class="w-5 h-5 text-[#0E4A4E]" viewBox="0 0 24 24" fill="none">
          <path
            d="M6 18L18 6M6 6l12 12"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </div>

    <!-- NAV -->
    <nav class="p-3.5 space-y-4 text-[15px]">
      <!-- INICIO (PRINCIPAL) -->
      <RouterLink
        to="/admin/inicio"
        @click="selectOption('inicio')"
        :class="[
          'w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 font-semibold',
          selectedOption === 'inicio'
            ? 'bg-[#3F8F94] text-white'
            : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
        ]"
      >
        <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none">
          <path
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M3 12l2-2 7-7 7 7M5 10v10h14V10"
          />
        </svg>
        <span :class="[collapsed ? 'hidden' : 'inline-block']" class="leading-snug">Inicio</span>
      </RouterLink>

      <!-- INGRESO / ADMISION -->
      <div v-if="hasIngresoOptions">
        <button
          type="button"
          @click="toggleMenu('ingreso')"
          class="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]"
        >
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 7a2 2 0 012-2h5l2 2h7a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M12 10v6M9 13h6"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
          <span :class="[collapsed ? 'hidden' : 'inline-block']" class="flex-1 text-left"
            >Ingreso/Admisión</span
          >
          <svg
            v-if="!collapsed"
            class="w-5 h-5 transition-transform duration-200"
            :class="menuOpen.ingreso ? 'rotate-180' : 'rotate-0'"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
        <div
          v-show="menuOpen.ingreso && !collapsed"
          class="mt-2 ml-12 rounded-lg bg-white/10 px-2 py-2 space-y-1.5"
        >
          <RouterLink
            v-if="canActivarHospitalizacion"
            to="/admin/activar_hospitalizacion"
            @click="selectOption('activar_hospitalizacion')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'activar_hospitalizacion'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Activar hospitalización
          </RouterLink>
          <RouterLink
            v-if="canPreInternamiento"
            to="/admin/pre_internamiento"
            @click="selectOption('pre_internamiento')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'pre_internamiento'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Pre internamiento
          </RouterLink>
          <RouterLink
            v-if="canInternar"
            to="/admin/internar"
            @click="selectOption('internar')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'internar'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Internar
          </RouterLink>
          <RouterLink
            v-if="canEditarInternamiento"
            to="/admin/editar_internamiento"
            @click="selectOption('editar_internamiento')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'editar_internamiento'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Editar internamiento
          </RouterLink>
        </div>
      </div>

      <!-- GESTION CLINICA / ESTANCIA -->
      <div v-if="canDiagnosticoFinal">
        <button
          type="button"
          @click="toggleMenu('gestion')"
          class="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]"
        >
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 3h6M10 3v4m4-4v4M4 11h16M5 7h14a1 1 0 011 1v11a1 1 0 01-1 1H5a1 1 0 01-1-1V8a1 1 0 011-1z"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M9 15h6M9 18h4"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
          <span :class="[collapsed ? 'hidden' : 'inline-block']" class="flex-1 text-left"
            >Gestión clínica/Estancia</span
          >
          <svg
            v-if="!collapsed"
            class="w-5 h-5 transition-transform duration-200"
            :class="menuOpen.gestion ? 'rotate-180' : 'rotate-0'"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
        <div
          v-show="menuOpen.gestion && !collapsed"
          class="mt-2 ml-12 rounded-lg bg-white/10 px-2 py-2 space-y-1.5"
        >
          <RouterLink
            v-if="canDiagnosticoFinal"
            to="/admin/diagnostico_final"
            @click="selectOption('diagnostico_final')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'diagnostico_final'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Diagnóstico final
          </RouterLink>
        </div>
      </div>

      <!-- FACTURACION / CUENTAS -->
      <div v-if="hasFacturacionOptions">
        <button
          type="button"
          @click="toggleMenu('facturacion')"
          class="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]"
        >
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M7 3h10a2 2 0 012 2v14l-3-2-3 2-3-2-3 2V5a2 2 0 012-2z"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M10 8h4M9.5 12h5M11 16h2"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
          <span :class="[collapsed ? 'hidden' : 'inline-block']" class="flex-1 text-left"
            >Facturación/Cuentas</span
          >
          <svg
            v-if="!collapsed"
            class="w-5 h-5 transition-transform duration-200"
            :class="menuOpen.facturacion ? 'rotate-180' : 'rotate-0'"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
        <div
          v-show="menuOpen.facturacion && !collapsed"
          class="mt-2 ml-12 rounded-lg bg-white/10 px-2 py-2 space-y-1.5"
        >
          <RouterLink
            v-if="canNotasCargoAbono"
            to="/admin/notas_cargo_abono"
            @click="selectOption('notas_cargo_abono')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'notas_cargo_abono'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Notas de cargo/abono
          </RouterLink>
          <RouterLink
            v-if="canCuentasExcesos"
            to="/admin/cuentas_excesos"
            @click="selectOption('cuentas_excesos')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'cuentas_excesos'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Cuentas de excesos
          </RouterLink>
          <RouterLink
            v-if="canOrdenPagoCuentas"
            to="/admin/orden_pago_cuentas"
            @click="selectOption('orden_pago_cuentas')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'orden_pago_cuentas'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Órdenes de pago
          </RouterLink>
          <RouterLink
            v-if="canOrdenPagoInterno"
            to="/admin/orden_pago_interno"
            @click="selectOption('orden_pago_interno')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'orden_pago_interno'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Órdenes de pago interno
          </RouterLink>
        </div>
      </div>

      <!-- ALTA PACIENTE -->
      <div v-if="hasAltaOptions">
        <button
          type="button"
          @click="toggleMenu('alta')"
          class="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]"
        >
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M8 12l3 3 5-5"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" />
          </svg>
          <span :class="[collapsed ? 'hidden' : 'inline-block']" class="flex-1 text-left"
            >Alta paciente</span
          >
          <svg
            v-if="!collapsed"
            class="w-5 h-5 transition-transform duration-200"
            :class="menuOpen.alta ? 'rotate-180' : 'rotate-0'"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
        <div
          v-show="menuOpen.alta && !collapsed"
          class="mt-2 ml-12 rounded-lg bg-white/10 px-2 py-2 space-y-1.5"
        >
          <RouterLink
            v-if="canProgramarAltas"
            to="/admin/programar_altas"
            @click="selectOption('programar_altas')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'programar_altas'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Programar alta
          </RouterLink>

          <RouterLink
            v-if="canAltas"
            to="/admin/altas"
            @click="selectOption('altas')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'altas'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Altas
          </RouterLink>
          <RouterLink
            v-if="canReimprimirAltas"
            to="/admin/reimprimir_altas"
            @click="selectOption('reimprimir_altas')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'reimprimir_altas'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Reimprimir altas
          </RouterLink>
        </div>
      </div>

      <!-- DOCUMENTOS / UTILIDADES -->
      <div v-if="hasDocumentosOptions">
        <button
          type="button"
          @click="toggleMenu('documentos')"
          class="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]"
        >
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M14 3v5h5M9 13h6M9 17h4"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
          <span :class="[collapsed ? 'hidden' : 'inline-block']" class="flex-1 text-left"
            >Documentos/Utilidades</span
          >
          <svg
            v-if="!collapsed"
            class="w-5 h-5 transition-transform duration-200"
            :class="menuOpen.documentos ? 'rotate-180' : 'rotate-0'"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
        <div
          v-show="menuOpen.documentos && !collapsed"
          class="mt-2 ml-12 rounded-lg bg-white/10 px-2 py-2 space-y-1.5"
        >
          <RouterLink
            v-if="canReimprimirInternamiento"
            to="/admin/reimprimir_internamiento"
            @click="selectOption('reimprimir_internamiento')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'reimprimir_internamiento'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Reimprimir internamiento
          </RouterLink>
          <RouterLink
            v-if="canAnularNotas"
            to="/admin/anular_notas"
            @click="selectOption('anular_notas')"
            :class="[
              'block w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'anular_notas'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Anular notas
          </RouterLink>
        </div>
      </div>
    </nav>
  </aside>
</template>

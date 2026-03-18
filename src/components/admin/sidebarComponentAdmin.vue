<script setup>
import { reactive, ref } from 'vue'

defineProps({ open: Boolean, collapsed: Boolean })
const emit = defineEmits(['close', 'toggleCollapsed'])

const selectedOption = ref('inicio')
const menuOpen = reactive({
  ingreso: true,
  gestion: false,
  facturacion: false,
  alta: false,
  documentos: false,
})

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
      <div>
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
          <button
            type="button"
            @click="selectOption('ingreso-nueva-admision')"
            :class="[
              'w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'ingreso-nueva-admision'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Nueva admisión
          </button>
          <button
            type="button"
            @click="selectOption('ingreso-pre-admision')"
            :class="[
              'w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'ingreso-pre-admision'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Pre-admisión
          </button>
        </div>
      </div>

      <!-- GESTION CLINICA / ESTANCIA -->
      <div>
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
          <button
            type="button"
            @click="selectOption('gestion-evolucion-clinica')"
            :class="[
              'w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'gestion-evolucion-clinica'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Evolución clínica
          </button>
          <button
            type="button"
            @click="selectOption('gestion-control-estancia')"
            :class="[
              'w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'gestion-control-estancia'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Control de estancia
          </button>
        </div>
      </div>

      <!-- FACTURACION / CUENTAS -->
      <div>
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
          <button
            type="button"
            @click="selectOption('facturacion-cuenta-paciente')"
            :class="[
              'w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'facturacion-cuenta-paciente'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Cuenta paciente
          </button>
          <button
            type="button"
            @click="selectOption('facturacion-resumen-cargos')"
            :class="[
              'w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'facturacion-resumen-cargos'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Resumen de cargos
          </button>
        </div>
      </div>

      <!-- ALTA PACIENTE -->
      <div>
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
          <button
            type="button"
            @click="selectOption('alta-programar')"
            :class="[
              'w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'alta-programar'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Programar alta
          </button>
          <button
            type="button"
            @click="selectOption('alta-medica')"
            :class="[
              'w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'alta-medica'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Alta médica
          </button>
        </div>
      </div>

      <!-- DOCUMENTOS / UTILIDADES -->
      <div>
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
          <button
            type="button"
            @click="selectOption('documentos-impresiones')"
            :class="[
              'w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'documentos-impresiones'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Impresiones
          </button>
          <button
            type="button"
            @click="selectOption('documentos-herramientas')"
            :class="[
              'w-full text-left px-3 py-2 rounded-md transition text-[15px] leading-6',
              selectedOption === 'documentos-herramientas'
                ? 'bg-[#3F8F94] text-white font-semibold'
                : 'text-[#0E4A4E] hover:bg-white/20 hover:text-[#0A3F42]',
            ]"
          >
            Herramientas
          </button>
        </div>
      </div>
    </nav>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue'
import { buscarPacienteStore } from '@/stores/buscarpaciente.store'

const activeSearchTab = ref('dni')
const store = buscarPacienteStore()

// Control de pasos en cascada
const step = ref(1) // 1: solo búsqueda, 2: resultados, 3: selección
const pacienteSeleccionado = ref(null)

function limpiarBusqueda() {
  step.value = 1
  pacienteSeleccionado.value = null
  store.pacientes = []
  currentPage.value = 1
  searchTerm.value = ''
}

//Formulario para cada modo
const formDni = ref({ modo: 'DNI', dni: '' })
const formPaciente = ref({ modo: 'PACIENTE', apepat: '', apemat: '', nombres: '' })
const formCuenta = ref({ modo: 'CUENTA', nroCuenta: '' })

// Paginación y búsqueda solo para la tabla de resultados
const currentPage = ref(1)
const pageSize = 10
const searchTerm = ref('')

const buscarDni = async () => {
  currentPage.value = 1
  searchTerm.value = ''
  await store.buscarpaciente(formDni.value)
  if (store.pacientes.length > 0 && step.value < 2) step.value = 2
}
const buscarPaciente = async () => {
  currentPage.value = 1
  searchTerm.value = ''
  await store.buscarpaciente(formPaciente.value)
  if (store.pacientes.length > 0 && step.value < 2) step.value = 2
}
const buscarCuenta = async () => {
  currentPage.value = 1
  searchTerm.value = ''
  await store.buscarpaciente(formCuenta.value)
  if (store.pacientes.length > 0 && step.value < 2) step.value = 2
}

const seleccionarPaciente = (pac) => {
  pacienteSeleccionado.value = pac
  if (step.value < 3) step.value = 3
}

const volverABusqueda = () => {
  step.value = 1
  pacienteSeleccionado.value = null
  store.pacientes = []
}

const filteredPacientes = computed(() => {
  if (!searchTerm.value) return store.pacientes
  const term = searchTerm.value.toLowerCase()
  return store.pacientes.filter(
    (pac) =>
      (pac.dni && pac.dni.toLowerCase().includes(term)) ||
      (pac.nombreCompleto && pac.nombreCompleto.toLowerCase().includes(term)) ||
      (pac.nroCuenta && pac.nroCuenta.toLowerCase().includes(term)),
  )
})

const paginatedPacientes = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredPacientes.value.slice(start, start + pageSize)
})

const totalPages = computed(() => Math.ceil(filteredPacientes.value.length / pageSize))
const goToPage = (n) => {
  if (n >= 1 && n <= totalPages.value) currentPage.value = n
}

// Paginación responsiva: máximo 7 botones, con elipsis
const visiblePages = computed(() => {
  const total = totalPages.value
  const curr = currentPage.value
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = []
  if (curr > 4) pages.push(1, '...')
  const start = Math.max(2, curr - 2)
  const end = Math.min(total - 1, curr + 2)
  for (let i = start; i <= end; i++) pages.push(i)
  if (end < total - 1) pages.push('...')
  pages.push(total)
  return pages
})
</script>

<template>
  <section
    class="w-full min-h-screen bg-gradient-to-br from-[#eaf6f7] to-[#f8fafc] py-8 px-2 sm:px-6"
  >
    <div class="w-full px-0">
      <div
        class="rounded-3xl border border-slate-100 bg-white shadow-2xl p-0 overflow-hidden w-full transition-all duration-300"
      >
        <!-- Header principal -->
        <div
          class="bg-gradient-to-r from-[#3F8F94] to-[#5bb6b9] px-8 py-10 flex flex-col gap-2 sm:gap-4 sm:flex-row sm:items-center sm:justify-between shadow-lg"
        >
          <div>
            <h1 class="text-3xl font-bold text-white tracking-tight mb-2">
              Activar hospitalización
            </h1>
            <p class="text-base text-[#eaf6f7] font-medium">
              Busca al paciente por número de cuenta, nombres/apellidos o DNI.
            </p>
          </div>
        </div>

        <!-- Paso 1: badge encima de los tabs -->
        <div class="flex flex-row items-center gap-4 px-8 pt-6 pb-0">
          <span
            class="inline-flex items-center gap-2 rounded-full bg-[#3F8F94] text-white px-5 py-2 text-sm font-semibold shadow-md border border-[#3F8F94]/20"
          >
            <!-- Icono de búsqueda moderno -->
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <circle cx="11" cy="11" r="6" stroke-width="2" />
              <line x1="17" y1="17" x2="21" y2="21" stroke-width="2" stroke-linecap="round" />
            </svg>
            Paso 1: Búsqueda de paciente
          </span>
        </div>

        <!-- Paso 1: Formulario de búsqueda -->
        <div class="px-4 py-8 sm:px-8 sm:py-10 bg-white flex flex-col gap-6">
          <!-- Tabs modernos -->
          <div
            class="flex flex-row gap-0 mb-8 w-full bg-white rounded-t-xl border-b border-slate-200 shadow-sm overflow-x-auto"
          >
            <button
              type="button"
              @click="
                () => {
                  activeSearchTab = 'dni'
                  limpiarBusqueda()
                }
              "
              class="flex-1 min-w-[120px] h-12 px-4 text-base font-semibold transition-all duration-200 border-b-4"
              :class="
                activeSearchTab === 'dni'
                  ? 'border-[#3F8F94] text-[#3F8F94] bg-white z-10'
                  : 'border-transparent text-slate-400 bg-slate-50 hover:text-[#3F8F94]'
              "
            >
              Buscar por DNI
            </button>
            <button
              type="button"
              @click="
                () => {
                  activeSearchTab = 'paciente'
                  limpiarBusqueda()
                }
              "
              class="flex-1 min-w-[120px] h-12 px-4 text-base font-semibold transition-all duration-200 border-b-4"
              :class="
                activeSearchTab === 'paciente'
                  ? 'border-[#3F8F94] text-[#3F8F94] bg-white z-10'
                  : 'border-transparent text-slate-400 bg-slate-50 hover:text-[#3F8F94]'
              "
            >
              Buscar por paciente
            </button>
            <button
              type="button"
              @click="
                () => {
                  activeSearchTab = 'cuenta'
                  limpiarBusqueda()
                }
              "
              class="flex-1 min-w-[120px] h-12 px-4 text-base font-semibold transition-all duration-200 border-b-4"
              :class="
                activeSearchTab === 'cuenta'
                  ? 'border-[#3F8F94] text-[#3F8F94] bg-white z-10'
                  : 'border-transparent text-slate-400 bg-slate-50 hover:text-[#3F8F94]'
              "
            >
              Buscar por cuenta
            </button>
          </div>

          <div class="bg-slate-50/60 rounded-2xl p-6 sm:p-8 shadow-sm">
            <article v-if="activeSearchTab === 'dni'" class="space-y-5">
              <h2 class="text-base font-semibold text-slate-900">Buscar por DNI</h2>
              <p class="text-sm leading-relaxed text-slate-500">Ingresa 8 dígitos del documento.</p>

              <div class="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end">
                <div class="w-full sm:max-w-xs">
                  <label class="mb-1.5 block text-sm font-medium text-slate-700">DNI</label>
                  <input
                    v-model="formDni.dni"
                    type="text"
                    maxlength="8"
                    placeholder="Ej: 21222222"
                    class="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                  />
                </div>

                <button
                  type="button"
                  @click="buscarDni"
                  :disable="store.loading"
                  class="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#3F8F94] px-6 text-sm font-semibold text-white transition hover:bg-[#357c80] sm:ml-2 sm:w-auto"
                >
                  Buscar DNI
                </button>
              </div>
            </article>

            <article v-else-if="activeSearchTab === 'paciente'" class="space-y-5">
              <h2 class="text-base font-semibold text-slate-900">Buscar por paciente</h2>
              <p class="text-sm leading-relaxed text-slate-500">
                Puedes usar apellido paterno, materno o nombres.
              </p>

              <div class="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
                <input
                  type="text"
                  placeholder="Apellido paterno"
                  class="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                  v-model="formPaciente.apepat"
                />
                <input
                  type="text"
                  v-model="formPaciente.apemat"
                  placeholder="Apellido materno"
                  class="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                />
                <input
                  type="text"
                  v-model="formPaciente.nombres"
                  placeholder="Nombres"
                  class="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                />
              </div>

              <div class="pt-2">
                <button
                  type="button"
                  @click="buscarPaciente"
                  :disabled="store.loading"
                  class="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#3F8F94] px-6 text-sm font-semibold text-white transition hover:bg-[#357c80] md:w-auto"
                >
                  Buscar paciente
                </button>
              </div>
            </article>

            <article v-else class="space-y-5">
              <h2 class="text-base font-semibold text-slate-900">Buscar por cuenta</h2>
              <p class="text-sm leading-relaxed text-slate-500">
                Ingresa el número de cuenta corriente.
              </p>

              <div class="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end">
                <div class="w-full sm:max-w-sm">
                  <label class="mb-1.5 block text-sm font-medium text-slate-700">Cta Nro.</label>
                  <input
                    type="text"
                    placeholder="Ej: 000123456"
                    class="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none ring-0 transition placeholder:text-slate-400 focus:border-slate-400"
                    v-model="formCuenta.nroCuenta"
                  />
                </div>

                <button
                  type="button"
                  @click="buscarCuenta"
                  :disabled="store.loading"
                  class="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#3F8F94] px-6 text-sm font-semibold text-white transition hover:bg-[#357c80] sm:ml-2 sm:w-auto"
                >
                  Buscar cuenta
                </button>
              </div>
            </article>
          </div>
        </div>

        <div class="my-10 h-px bg-slate-200"></div>

        <!-- Paso 2: Resultados, aparece debajo tras buscar -->
        <div
          v-if="step >= 2"
          class="rounded-2xl border border-slate-200 bg-white mt-8 mb-10 shadow-lg"
        >
          <div
            class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-8 pt-8 mb-2"
          >
            <span
              class="inline-flex items-center gap-2 bg-[#3F8F94] text-white text-sm font-semibold rounded-full px-5 py-2 shadow"
            >
              <!-- Icono de lista moderna -->
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <rect x="4" y="6" width="16" height="2" rx="1" />
                <rect x="4" y="11" width="16" height="2" rx="1" />
                <rect x="4" y="16" width="10" height="2" rx="1" />
              </svg>
              Paso 2: Resultados de búsqueda
            </span>
            <span v-if="filteredPacientes.length > 0" class="text-sm text-slate-500 ml-2"
              >{{ filteredPacientes.length }} resultado<span v-if="filteredPacientes.length > 1"
                >s</span
              ></span
            >
          </div>
          <div
            class="border-b border-slate-200 px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
          >
            <div>
              <h3 class="text-lg font-semibold text-slate-900">Resultados de búsqueda</h3>
              <p class="text-sm text-slate-500">Selecciona un paciente para continuar.</p>
            </div>
            <div class="flex justify-end w-full sm:w-auto">
              <input
                v-model="searchTerm"
                type="text"
                placeholder="Buscar paciente, DNI o cuenta..."
                class="w-full sm:w-64 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#3F8F94] shadow-sm"
              />
            </div>
          </div>

          <div class="px-8 py-10 text-center">
            <template v-if="store.loading">
              <span class="text-sm text-slate-500">Buscando pacientes...</span>
            </template>
            <template v-else-if="store.pacientes.length === 0">
              <p class="text-sm text-slate-500">
                Realiza una búsqueda para visualizar pacientes aquí.
              </p>
            </template>
            <template v-else>
              <div class="overflow-x-auto rounded-xl border border-slate-100 shadow-sm">
                <table class="min-w-205 w-full text-sm">
                  <thead class="bg-slate-50 text-left text-slate-600">
                    <tr>
                      <th class="px-6 py-3 font-semibold">DNI</th>
                      <th class="px-6 py-3 font-semibold">Paciente</th>
                      <th class="px-6 py-3 font-semibold">Nro Cta</th>
                      <th class="px-6 py-3 font-semibold">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="(pac, idx) in paginatedPacientes"
                      :key="pac.dni + '-' + idx"
                      class="hover:bg-slate-50 transition"
                    >
                      <td class="px-6 py-3">{{ pac.dni }}</td>
                      <td class="px-6 py-3">{{ pac.nombreCompleto }}</td>
                      <td class="px-6 py-3">{{ pac.nroCuenta }}</td>
                      <td class="px-6 py-3">
                        <button
                          class="rounded-lg bg-[#3F8F94] px-4 py-2 text-xs text-white font-semibold shadow hover:bg-[#357c80] transition"
                          @click="seleccionarPaciente(pac)"
                        >
                          Seleccionar
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-if="totalPages > 1" class="mt-6 flex flex-wrap justify-center gap-2">
                <button
                  @click="goToPage(currentPage - 1)"
                  :disabled="currentPage === 1"
                  class="rounded px-2 py-1 text-xs border border-slate-300 bg-white hover:bg-slate-100"
                >
                  Anterior
                </button>
                <span
                  v-for="n in visiblePages"
                  :key="n + '-page'"
                  @click="n !== '...' && goToPage(n)"
                  :class="[
                    n === '...'
                      ? 'px-2 py-1 text-xs text-slate-400 select-none cursor-default'
                      : 'cursor-pointer rounded px-2 py-1 text-xs',
                    n === currentPage
                      ? 'bg-[#3F8F94] text-white'
                      : n !== '...'
                        ? 'bg-white border border-slate-300 hover:bg-slate-100'
                        : '',
                  ]"
                >
                  {{ n }}
                </span>
                <button
                  @click="goToPage(currentPage + 1)"
                  :disabled="currentPage === totalPages"
                  class="rounded px-2 py-1 text-xs border border-slate-300 bg-white hover:bg-slate-100"
                >
                  Siguiente
                </button>
              </div>
            </template>
          </div>
        </div>

        <!-- Paso 3: Selección, aparece debajo tras seleccionar -->
        <div v-if="step === 3" class="mt-8 rounded-2xl border border-slate-200 bg-white shadow-lg">
          <div
            class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-8 pt-8 mb-2"
          >
            <span
              class="inline-flex items-center gap-2 bg-[#3F8F94] text-white text-sm font-semibold rounded-full px-5 py-2 shadow"
            >
              <!-- Icono de check moderno -->
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <polyline
                  points="5 13 10 18 19 7"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              Paso 3: Selección de paciente
            </span>
          </div>
          <div
            class="border-b border-slate-200 px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
          >
            <div>
              <h3 class="text-lg font-semibold text-slate-900">Paciente seleccionado</h3>
              <p class="text-sm text-slate-500">
                <span class="font-semibold">{{ pacienteSeleccionado?.nombreCompleto }}</span>
                <span v-if="pacienteSeleccionado?.dni"> (DNI: {{ pacienteSeleccionado.dni }})</span>
              </p>
            </div>
            <button
              @click="volverABusqueda"
              class="mt-2 sm:mt-0 rounded-lg bg-slate-200 px-4 py-2 text-xs text-slate-700 font-semibold hover:bg-slate-300 shadow"
            >
              Volver a buscar
            </button>
          </div>

          <div class="overflow-x-auto rounded-xl border border-slate-100 shadow-sm">
            <table class="min-w-205 w-full text-sm">
              <thead class="bg-slate-50 text-left text-slate-600">
                <tr>
                  <th class="px-6 py-3 font-semibold">Nro Cta</th>
                  <th class="px-6 py-3 font-semibold">Internam.</th>
                  <th class="px-6 py-3 font-semibold">Plan</th>
                  <th class="px-6 py-3 font-semibold">Atención</th>
                  <th class="px-6 py-3 font-semibold">Usó</th>
                  <th class="px-6 py-3 font-semibold">Compañía</th>
                  <th class="px-6 py-3 font-semibold">Empresa</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colspan="7" class="px-6 py-10 text-center text-slate-500">
                    Sin datos por mostrar.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

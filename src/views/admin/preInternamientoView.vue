<script setup>
import { ref, computed } from 'vue'
import { buscarPacienteStore } from '@/stores/buscarpaciente.store'

const activeSearchTab = ref('paciente')
const store = buscarPacienteStore()

const formPaciente = ref({ modo: 'PACIENTE', apepat: '', apemat: '', nombres: '' })
const formCuenta = ref({ modo: 'CUENTA', numeroCuenta: '' })

const searchText = ref('')
const currentPage = ref(1)
const pageSize = 10

function limpiarBusqueda() {
  formPaciente.value = { modo: 'PACIENTE', apepat: '', apemat: '', nombres: '' }
  formCuenta.value = { modo: 'CUENTA', numeroCuenta: '' }
  store.pacientes = []
  searchText.value = ''
  currentPage.value = 1
}

async function buscarPorPaciente() {
  const payload = { modo: 'PACIENTE' }
  if (formPaciente.value.apepat) payload.apepat = formPaciente.value.apepat
  if (formPaciente.value.apemat) payload.apemat = formPaciente.value.apemat
  if (formPaciente.value.nombres) payload.nombres = formPaciente.value.nombres
  await store.buscarpaciente(payload)
  currentPage.value = 1
}

const filteredPacientes = computed(() => {
  if (!searchText.value) return store.pacientes
  return store.pacientes.filter((p) =>
    (p.nombreCompleto || '').toLowerCase().includes(searchText.value.toLowerCase()),
  )
})

const paginatedPacientes = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredPacientes.value.slice(start, start + pageSize)
})

const totalPages = computed(() => Math.ceil(filteredPacientes.value.length / pageSize))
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
            <h1 class="text-3xl font-bold text-white tracking-tight mb-2">Pre-Internamiento</h1>
            <br />
            <p class="text-base text-[#eaf6f7] font-medium">
              Busca al paciente por nombres o apellidos o número de cuenta para iniciar el proceso
              de pre-internamiento.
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
        <!-- Paso 1. Formulario de búsqueda -->
        <div class="px-4 py-8 sm:px-8 sm:py-10 bg-white flex flex-col gap-6">
          <!-- Tabs de búsqueda -->
          <div
            class="flex flex-row gap-0 mb-8 w-full bg-white rounded-t-xl border-b border-slate-200 shadow-sm overflow-x-auto"
          >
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
            <article v-if="activeSearchTab === 'paciente'" class="space-y-5">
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
                  :disabled="store.loading"
                  @click="buscarPorPaciente"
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
                    v-model="formCuenta.numeroCuenta"
                  />
                </div>

                <button
                  type="button"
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

        <!-- Búsqueda de paciente si se busca por nombres o apellidos listará una tabla, solo para modo PACIENTE tabla-->
        <div class="rounded-2xl border border-slate-200 bg-white mt-8 mb-10 shadow-lg">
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
            <span class="text-sm text-slate-500 ml-2">Resultado</span>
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
                type="text"
                placeholder="Buscar paciente, DNI o cuenta..."
                class="w-full sm:w-64 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#3F8F94] shadow-sm"
                v-model="searchText"
                @input="currentPage = 1"
              />
            </div>
          </div>

          <div class="px-8 py-10 text-center">
            <div class="overflow-x-auto rounded-xl border border-slate-100 shadow-sm">
              <table class="min-w-205 w-full text-sm">
                <thead class="bg-slate-50 text-left text-slate-600">
                  <tr>
                    <th class="px-4 py-3 font-semibold text-center">#</th>
                    <th class="px-6 py-3 font-semibold text-center">Paciente</th>
                    <th class="px-6 py-3 font-semibold text-center">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(paciente, idx) in paginatedPacientes"
                    :key="paciente.idPersonal"
                    class="hover:bg-slate-50 transition"
                  >
                    <td class="px-4 py-3 text-center font-semibold">
                      {{ (currentPage - 1) * pageSize + idx + 1 }}
                    </td>
                    <td class="px-6 py-3">{{ paciente.nombreCompleto }}</td>
                    <td class="px-6 py-3">
                      <button
                        class="rounded-lg bg-[#3F8F94] px-4 py-2 text-xs text-white font-semibold shadow hover:bg-[#357c80] transition"
                      >
                        Seleccionar
                      </button>
                    </td>
                  </tr>
                </tbody>
                <div class="flex justify-center items-center gap-2 mt-4 w-full">
                  <button
                    :disabled="currentPage === 1"
                    @click="currentPage--"
                    class="flex items-center gap-1 px-4 py-2 rounded-lg font-semibold shadow transition bg-white border border-[#3F8F94] text-[#3F8F94] hover:bg-[#3F8F94] hover:text-white disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                    Anterior
                  </button>
                  <span class="mx-2 text-sm font-medium text-slate-600 select-none"
                    >Página {{ currentPage }} de {{ totalPages }}</span
                  >
                  <button
                    :disabled="currentPage === totalPages || totalPages === 0"
                    @click="currentPage++"
                    class="flex items-center gap-1 px-4 py-2 rounded-lg font-semibold shadow transition bg-white border border-[#3F8F94] text-[#3F8F94] hover:bg-[#3F8F94] hover:text-white disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed"
                  >
                    Siguiente
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>
              </table>
            </div>
          </div>
        </div>

        <!-- Paso2. Se mostrará información de la cuenta detalle del paciente selccionaod en la tabla a anterior o de auqel que fue buscado por campos completos en MODO PACIENT y por el MODO CUENTE-->
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { internamientoStore } from '@/stores/internamiento/internamiento.store'

const activeView = ref('preinternamiento')
const activeSearchTab = ref('paciente')

const apiInternamientoStore = internamientoStore()
const { internamientos, loading } = storeToRefs(apiInternamientoStore)

onMounted(async () => {
  if (internamientos.value.length === 0) {
    await apiInternamientoStore.loadPreintPendientes()
  }
})

//Mostrar PREINTERNAMIENTOS PENDIENTES
</script>

<template>
  <section
    class="w-full min-h-screen bg-linear-to-br from-[#eaf6f7] to-[#f8fafc] py-8 px-2 sm:px-6"
  >
    <div class="w-full px-0">
      <div
        class="rounded-3xl border border-slate-100 bg-white shadow-2xl p-0 overflow-hidden w-full transition-all duration-300"
      >
        <div
          class="bg-linear-to-r from-[#3F8F94] to-[#5bb6b9] px-8 py-10 flex flex-col gap-2 sm:gap-4 sm:flex-row sm:items-center sm:justify-between shadow-lg"
        >
          <div>
            <h1 class="text-3xl font-bold text-white tracking-tight mb-2">Internar Paciente</h1>
            <br />
          </div>
        </div>

        <div class="flex flex-row items-center gap-3 px-8 pt-6 pb-0">
          <button
            type="button"
            @click="activeView = 'preinternamiento'"
            class="inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold shadow-md border transition-all"
            :class="
              activeView === 'preinternamiento'
                ? 'bg-[#3F8F94] text-white border-[#3F8F94]/20'
                : 'bg-white text-[#3F8F94] border-[#3F8F94]/40 hover:bg-[#eaf6f7]'
            "
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 17v-2m3 2v-4m3 4V7M5 21h14"
              />
            </svg>
            PREINTERNAMIENTOS
          </button>

          <button
            type="button"
            @click="activeView = 'internamiento'"
            class="inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold shadow-md border transition-all"
            :class="
              activeView === 'internamiento'
                ? 'bg-[#3F8F94] text-white border-[#3F8F94]/20'
                : 'bg-white text-[#3F8F94] border-[#3F8F94]/40 hover:bg-[#eaf6f7]'
            "
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <circle cx="11" cy="11" r="6" stroke-width="2" />
              <line x1="17" y1="17" x2="21" y2="21" stroke-width="2" stroke-linecap="round" />
            </svg>
            INTERNAMIENTO
          </button>
        </div>

        <div
          v-if="activeView === 'internamiento'"
          class="px-4 py-8 sm:px-8 sm:py-10 bg-white flex flex-col gap-6"
        >
          <div
            class="flex flex-row gap-0 mb-8 w-full bg-white rounded-t-xl border-b border-slate-200 shadow-sm overflow-x-auto"
          >
            <button
              type="button"
              @click="activeSearchTab = 'paciente'"
              class="flex-1 min-w-30 h-12 px-4 text-base font-semibold transition-all duration-200 border-b-4"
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
              @click="activeSearchTab = 'cuenta'"
              class="flex-1 min-w-30 h-12 px-4 text-base font-semibold transition-all duration-200 border-b-4"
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
                />
                <input
                  type="text"
                  placeholder="Apellido materno"
                  class="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                />
                <input
                  type="text"
                  placeholder="Nombres"
                  class="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                />
              </div>

              <div class="pt-2">
                <button
                  type="button"
                  class="inline-flex items-center justify-center rounded-xl bg-[#3F8F94] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#357f83]"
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

              <div class="mt-5 flex flex-col gap-4 md:flex-row md:items-end md:gap-5">
                <div class="w-full max-w-xl">
                  <label class="mb-2 block text-sm font-medium text-slate-700">Cta Nro.</label>
                  <input
                    type="text"
                    placeholder="Ej: 000123456"
                    class="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                  />
                </div>

                <button
                  type="button"
                  class="inline-flex items-center justify-center rounded-xl bg-[#3F8F94] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#357f83]"
                >
                  Buscar cuenta
                </button>
              </div>
            </article>
          </div>
        </div>

        <div v-else class="px-4 py-8 sm:px-8 sm:py-10 bg-white">
          <div class="bg-slate-50/60 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 class="text-base font-semibold text-slate-900 mb-4">Listado de preinternamiento</h2>

            <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table class="min-w-full text-sm text-left text-slate-700">
                <thead class="bg-slate-100 text-slate-700">
                  <tr>
                    <th class="px-4 py-3 font-semibold">#</th>
                    <th class="px-4 py-3 font-semibold">CtaCte</th>
                    <th class="px-4 py-3 font-semibold">Paciente</th>
                    <th class="px-4 py-3 font-semibold">Médico</th>
                    <th class="px-4 py-3 font-semibold">Especialidad</th>
                    <th class="px-4 py-3 font-semibold">Fecha Pre Int/Cia</th>
                    <th class="px-4 py-3 font-semibold">Login</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="loading">
                    <td colspan="7" class="px-4 py-8 text-center text-slate-500">
                      Cargando preinternamientos pendientes...
                    </td>
                  </tr>
                  <tr v-else-if="internamientos.length === 0">
                    <td colspan="7" class="px-4 py-8 text-center text-slate-500">
                      Sin resultados por mostrar
                    </td>
                  </tr>
                  <tr
                    v-else
                    v-for="(item, index) in internamientos"
                    :key="item.idInt || index"
                    class="border-t border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    <td class="px-4 py-3">{{ index + 1 }}</td>
                    <td class="px-4 py-3">{{ item.ctacte }}</td>
                    <td class="px-4 py-3">{{ item.paciente }}</td>
                    <td class="px-4 py-3">{{ item.medico }}</td>
                    <td class="px-4 py-3">{{ item.especialidad }}</td>
                    <td class="px-4 py-3">{{ item.fechaPreIntCia }}</td>
                    <td class="px-4 py-3">{{ item.login }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

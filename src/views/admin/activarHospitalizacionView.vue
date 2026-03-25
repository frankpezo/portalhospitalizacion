<script setup>
import { ref } from 'vue'
import { buscarPacienteStore } from '@/stores/buscarpaciente.store'

const activeSearchTab = ref('dni')
const store = buscarPacienteStore()

//Formulario para cada modo
const formDni = ref({ modo: 'DNI', dni: '' })
const formPaciente = ref({ modo: 'PACIENTE', apepat: '', apemat: '', nombres: '' })
const formCuenta = ref({ modo: 'CUENTA', nroCuenta: '' })

const buscarDni = () => store.buscarpaciente(formDni.value)
const buscarPaciente = () => store.buscarpaciente(formPaciente.value)
const buscarCuenta = () => store.buscarpaciente(formCuenta.value)
</script>

<template>
  <section class="w-full p-3 sm:p-4 lg:p-6">
    <div class="mx-auto max-w-375">
      <div class="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm sm:p-10 lg:p-12">
        <div class="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div class="min-w-0">
            <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Activar hospitalización
            </h1>
            <p class="mt-5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Busca al paciente por número de cuenta, nombres/apellidos o DNI.
            </p>
          </div>
          <span
            class="inline-flex w-fit items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
          >
            Paso 1: Búsqueda de paciente
          </span>
        </div>

        <div class="my-12 h-px bg-slate-200"></div>

        <div class="rounded-xl border border-slate-200">
          <div class="border-b border-slate-200 p-4 sm:p-5">
            <div
              class="flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:pb-0"
            >
              <button
                type="button"
                @click="activeSearchTab = 'dni'"
                class="h-12 min-w-45 rounded-lg px-6 text-sm font-semibold transition sm:min-w-0"
                :class="
                  activeSearchTab === 'dni'
                    ? 'bg-[#3F8F94] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-100'
                "
              >
                Buscar por DNI
              </button>
              <button
                type="button"
                @click="activeSearchTab = 'paciente'"
                class="h-12 min-w-45 rounded-lg px-6 text-sm font-semibold transition sm:min-w-0"
                :class="
                  activeSearchTab === 'paciente'
                    ? 'bg-[#3F8F94] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-100'
                "
              >
                Buscar por paciente
              </button>
              <button
                type="button"
                @click="activeSearchTab = 'cuenta'"
                class="h-12 min-w-45 rounded-lg px-6 text-sm font-semibold transition sm:min-w-0"
                :class="
                  activeSearchTab === 'cuenta'
                    ? 'bg-[#3F8F94] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-100'
                "
              >
                Buscar por cuenta
              </button>
            </div>
          </div>

          <div class="bg-slate-50/40 p-6 sm:p-8">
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
                    placeholder="Ej: 73366268"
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

        <div class="my-12 h-px bg-slate-200"></div>

        <div class="rounded-xl border border-slate-200">
          <div
            class="flex flex-col gap-2 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            <div>
              <h3 class="text-base font-semibold text-slate-900">Resultados de búsqueda</h3>
              <p class="text-sm text-slate-500">Selecciona un paciente para continuar.</p>
            </div>
            <span
              class="inline-flex w-fit items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
            >
              {{ store.pacientes.length }} resultados
            </span>
          </div>

          <div class="px-4 py-12 text-center sm:px-5">
            <template v-if="store.loading">
              <span class="text-sm text-slate-500">Buscando pacientes...</span>
            </template>
            <template v-else-if="store.pacientes.length === 0">
              <p class="text-sm text-slate-500">
                Realiza una búsqueda para visualizar pacientes aquí.
              </p>
            </template>
            <template v-else>
              <div class="overflow-x-auto">
                <table class="min-w-205 w-full text-sm">
                  <thead class="bg-slate-50 text-left text-slate-600">
                    <tr>
                      <th class="px-4 py-3 font-semibold">DNI</th>
                      <th class="px-4 py-3 font-semibold">Paciente</th>
                      <th class="px-4 py-3 font-semibold">Nro Cta</th>
                      <th class="px-4 py-3 font-semibold">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(pac, idx) in store.pacientes" :key="pac.dni + '-' + idx">
                      <td class="px-4 py-2">{{ pac.dni }}</td>
                      <td class="px-4 py-2">{{ pac.nombreCompleto }}</td>
                      <td class="px-4 py-2">{{ pac.nroCuenta }}</td>
                      <td class="px-4 py-2">
                        <!-- idPersonal oculto, pero disponible para lógica -->
                        <button
                          class="rounded bg-[#3F8F94] px-3 py-1 text-xs text-white hover:bg-[#357c80]"
                        >
                          Seleccionar
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </template>
          </div>
        </div>

        <div class="mt-6 rounded-xl border border-slate-200">
          <div class="border-b border-slate-200 px-4 py-4 sm:px-5">
            <h3 class="text-base font-semibold text-slate-900">
              Cuentas de internamiento del paciente
            </h3>
            <p class="text-sm text-slate-500">
              Aquí se mostrarán las cuentas activas para selección.
            </p>
          </div>

          <div class="overflow-x-auto">
            <table class="min-w-205 w-full text-sm">
              <thead class="bg-slate-50 text-left text-slate-600">
                <tr>
                  <th class="px-4 py-3 font-semibold">Nro Cta</th>
                  <th class="px-4 py-3 font-semibold">Internam.</th>
                  <th class="px-4 py-3 font-semibold">Plan</th>
                  <th class="px-4 py-3 font-semibold">Atención</th>
                  <th class="px-4 py-3 font-semibold">Usó</th>
                  <th class="px-4 py-3 font-semibold">Compañía</th>
                  <th class="px-4 py-3 font-semibold">Empresa</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colspan="7" class="px-4 py-8 text-center text-slate-500">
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

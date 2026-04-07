<script setup>
import { reactive } from 'vue'

const emit = defineEmits(['close', 'submit'])

const hoy = new Date()
const fechaHoy = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000)
  .toISOString()
  .split('T')[0]

const form = reactive({
  fechaInternamiento: fechaHoy,
  especialidad: '',
  medico: '',
  diagnostico: '',
  codigoCie10: '',
  cie10: '',
  otroDiagnostico: '',
})

function cerrar() {
  emit('close')
}

function agregarDiagnostico() {
  emit('submit', { ...form })
}
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/45 p-2 sm:p-6"
    @click.self="cerrar"
  >
    <div class="w-full max-w-5xl rounded-2xl bg-white shadow-2xl overflow-hidden">
      <div
        class="flex items-center justify-between border-b border-slate-200 px-5 sm:px-7 py-4 bg-slate-50"
      >
        <h3 class="text-lg sm:text-xl font-bold text-slate-800">Ingresar diagnóstico</h3>
        <button
          type="button"
          aria-label="Cerrar modal"
          class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 transition"
          @click="cerrar"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form class="p-6 sm:p-8 md:p-10" @submit.prevent="agregarDiagnostico">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          <div class="space-y-2">
            <label class="block text-sm font-semibold text-slate-700">Fecha internamiento</label>
            <input
              v-model="form.fechaInternamiento"
              type="date"
              class="w-full min-h-13 rounded-xl border border-slate-300 px-4 py-3.5 text-sm focus:border-[#3F8F94] outline-none"
            />
          </div>

          <div class="space-y-2">
            <label class="block text-sm font-semibold text-slate-700">Especialidad</label>
            <input
              v-model="form.especialidad"
              type="text"
              class="w-full min-h-13 rounded-xl border border-slate-300 px-4 py-3.5 text-sm focus:border-[#3F8F94] outline-none"
            />
          </div>

          <div class="space-y-2">
            <label class="block text-sm font-semibold text-slate-700">Médico</label>
            <input
              v-model="form.medico"
              type="text"
              class="w-full min-h-13 rounded-xl border border-slate-300 px-4 py-3.5 text-sm focus:border-[#3F8F94] outline-none"
            />
          </div>

          <div class="space-y-2">
            <label class="block text-sm font-semibold text-slate-700">Diagnóstico</label>
            <input
              v-model="form.diagnostico"
              type="text"
              class="w-full min-h-13 rounded-xl border border-slate-300 px-4 py-3.5 text-sm focus:border-[#3F8F94] outline-none"
            />
          </div>

          <div class="space-y-2">
            <label class="block text-sm font-semibold text-slate-700">Código Cie10</label>
            <input
              v-model="form.codigoCie10"
              type="text"
              class="w-full min-h-13 rounded-xl border border-slate-300 px-4 py-3.5 text-sm focus:border-[#3F8F94] outline-none"
            />
          </div>

          <div class="space-y-2">
            <label class="block text-sm font-semibold text-slate-700">Cie10</label>
            <input
              v-model="form.cie10"
              type="text"
              class="w-full min-h-13 rounded-xl border border-slate-300 px-4 py-3.5 text-sm focus:border-[#3F8F94] outline-none"
            />
          </div>

          <div class="space-y-2 lg:col-span-2">
            <label class="block text-sm font-semibold text-slate-700">Otro diagnóstico</label>
            <input
              v-model="form.otroDiagnostico"
              type="text"
              class="w-full min-h-13 rounded-xl border border-slate-300 px-4 py-3.5 text-sm focus:border-[#3F8F94] outline-none"
            />
          </div>
        </div>

        <div class="pt-8 flex justify-end">
          <button
            type="submit"
            class="rounded-xl bg-linear-to-r from-[#3F8F94] to-[#5bb6b9] px-6 py-3 text-sm font-bold text-white hover:from-[#357c80] hover:to-[#3F8F94] transition"
          >
            Agregar Diagnóstico
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

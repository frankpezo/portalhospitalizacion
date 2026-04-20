<script setup>
import { onMounted, ref, watch, computed } from 'vue'
import { storeToRefs } from 'pinia'

import { internamientoStore } from '@/stores/internamiento/internamiento.store'
import { cuentaPreIntPendientesStore } from '@/stores/internamiento/cuenta.store'
/* import { responsableHospitalizacionStore } from '@/stores/internamiento/responsableHospitalizacion.store' */
import { segundoformulariodetalleStore } from '@/stores/preinternamiento/segundoformulariodetalle.store'
import { medicosStore } from '@/stores/medico.store'
import { especialidadesStore } from '@/stores/especialidad.store'
import { sucursalesStore } from '@/stores/sucursal.store'
import { liquidadoresStore } from '@/stores/liquidador.store'
import { tipohabitacionesStore } from '@/stores/tipoHabitacion.store'
import { successAlert } from '@/utils/alert'

// Vistas y pestañas
const activeView = ref('preinternamiento')
const activeSearchTab = ref('paciente')

// Stores principales
const apiInternamientoStore = internamientoStore()
const { internamientos, loading } = storeToRefs(apiInternamientoStore)
const apiCuentaPreintStore = cuentaPreIntPendientesStore()
const apiFormularioDetalleStore = segundoformulariodetalleStore()
/* const apiResponsableStore = responsableHospitalizacionStore() */

// Datos formulario
const fechaInternamiento = ref('')
const horaInternamiento = ref('')
const nroHabitacion = ref('')

// Responsable
const nombreResponsable = ref('')
const direccionResponsable = ref('')
const telefonoResponsable = ref('')

// Médicos
const medicoStore = medicosStore()
const medicoInput = ref('')
const medicoDropdown = ref(false)
const medicosFiltrados = computed(() =>
  medicoInput.value
    ? medicoStore.medicos.filter((m) =>
        m.nombre.toLowerCase().includes(medicoInput.value.toLowerCase()),
      )
    : [],
)

// Especialidades
const especialidadStore = especialidadesStore()
const especialidadInput = ref('')
const especialidadDropdown = ref(false)
const especialidadesFiltradas = computed(() =>
  especialidadInput.value
    ? especialidadStore.especialidades.filter((e) =>
        e.nombre.toLowerCase().includes(especialidadInput.value.toLowerCase()),
      )
    : [],
)

// Tipo internamiento y paquete
const tipoInternamiento = ref('')
const paquete = ref('')

// Sucursal
const sucursalStore = sucursalesStore()
const sucursal = ref('')

// Liquidador
const liquidadorStore = liquidadoresStore()
const liquidador = ref('')

// Tipo habitación
const tipoHabitacionStore = tipohabitacionesStore()
const habitacion = ref('')

//cAMA
const cama = ref('')

// onMounted agrupado
onMounted(() => {
  if (internamientos.value.length === 0) apiInternamientoStore.loadPreintPendientes()
  if (medicoStore.medicos.length === 0) medicoStore.getMedico()
  if (especialidadStore.especialidades.length === 0) especialidadStore.getEspecialidad()
  if (sucursalStore.sucursales.length === 0) sucursalStore.getSucursal()
  if (liquidadorStore.liquidadores.length === 0) liquidadorStore.getLiquidador()
  if (tipoHabitacionStore.habitaciones.length === 0) tipoHabitacionStore.loadTipoHabitacion()
})

// Función para seleccionar preinternamiento
function selectPreinternamiento(numeroCuenta, idInt) {
  console.log('idInt recibido:', idInt)
  apiCuentaPreintStore.loadDetalleCuentaPorNumeroCuenta(numeroCuenta)
  /* apiResponsableStore.loadResponsableHospitalizacion(idInt) */
  apiFormularioDetalleStore.obtenerDetalleSegundoFormulario(idInt)
  // Asignar fecha y hora actual
  const now = new Date()
  // Formato YYYY-MM-DD para input date
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  fechaInternamiento.value = `${yyyy}-${mm}-${dd}`
  // Formato HH:MM para input time
  const hh = String(now.getHours()).padStart(2, '0')
  const min = String(now.getMinutes()).padStart(2, '0')
  horaInternamiento.value = `${hh}:${min}`
}

const onSeguirClick = async () => {
  //Actualizar formulario  internamiento previo
  const formDataInternamiento = {
    internamiento: {
      idInt: apiFormularioDetalleStore.detalle?.idInt, // o el idInt seleccionado
      idCtacte: apiCuentaPreintStore.detalleCuenta?.idCtacte,
      idMedico: medicoStore.medicoSelected?.idPersonal,
      idEspecialidad: especialidadStore.especialidadSelected?.idEspecialidad,
      tipoInt: tipoInternamiento.value,
      sucursal: sucursal.value,
      paquete: paquete.value,
      nroHab: nroHabitacion.value,
      tipoHab: habitacion.value,
      // otros campos si necesitas
    },
    responsable: {
      idInt: apiFormularioDetalleStore.detalle?.idInt,
      nombre: nombreResponsable.value,
      direc: direccionResponsable.value,
      fono: telefonoResponsable.value,
    },
    idLiqUser: liquidador.value,
  }

  const formDataHab = {
    idIntHab: '',
    idInt: apiFormularioDetalleStore.detalle?.idInt,
    idCtacte: apiCuentaPreintStore.detalleCuenta?.idCtacte,
    idServicio: habitacion.value,
    fecha: fechaInternamiento.value, // formato yyyy-MM-dd
    hora: horaInternamiento.value, // solo fecha, por restricción actual
    estado: '1',
    cama: cama.value,
  }
  console.log('formDataInternamiento:', formDataInternamiento)
  console.log('formDataHab:', formDataHab)
  try {
    await Promise.all([
      apiInternamientoStore.updateHospInt(formDataInternamiento),
      apiInternamientoStore.registrarHospIntHab(formDataHab),
    ])
    successAlert('Se registró los primeros datos correctamente')
  } catch (e) {
    console.error('Error al registrar internamiento:', e)
  }
}

// Watchers
watch(
  () => apiCuentaPreintStore.detalleCuenta,
  (nuevoDetalle) => {
    if (nuevoDetalle) {
      console.log('Detalle de cuenta cargado:', nuevoDetalle)
      liquidador.value = nuevoDetalle.idLiqUser || ''
    }
  },
)

watch(
  () => apiFormularioDetalleStore.detalle,
  (nuevoDetalle) => {
    if (nuevoDetalle) {
      //FORMULARIO INTERNAMIENTO
      especialidadInput.value = nuevoDetalle.especialidad || ''
      medicoInput.value = nuevoDetalle.medico || ''
      tipoInternamiento.value = nuevoDetalle.tipoInt || ''
      paquete.value = nuevoDetalle.paquete || ''
      sucursal.value = nuevoDetalle.sucursal || ''
      nroHabitacion.value = nuevoDetalle.nroHab || ''
      habitacion.value = nuevoDetalle.tipoHab || ''
      //DATOS RESPONSABLE
      nombreResponsable.value = nuevoDetalle.responsableNombre || ''
      direccionResponsable.value = nuevoDetalle.responsableDirec || ''
      telefonoResponsable.value = nuevoDetalle.responsableFono || ''
    } else {
      nombreResponsable.value = ''
      direccionResponsable.value = ''
      telefonoResponsable.value = ''
    }
  },
)

/* watch(
  () => apiResponsableStore.responsable,
  (nuevo) => {
    nombreResponsable.value = nuevo?.nombre || ''
    direccionResponsable.value = nuevo?.direccion || ''
    telefonoResponsable.value = nuevo?.telefono || ''
  },
  { immediate: true },
) */

function seleccionarMedico(med) {
  medicoInput.value = med.nombre
  medicoStore.medicoSelected = med
  medicoDropdown.value = false
  console.log('Médico seleccionado:', med)
}

function seleccionarEspecialidad(esp) {
  especialidadInput.value = esp.nombre
  especialidadStore.especialidadSelected = esp
  especialidadDropdown.value = false
  console.log('Especialidad seleccionada:', esp)
}

watch(
  () => tipoInternamiento.value,
  (nuevoValor) => {
    console.log('Tipo Internamiento seleccionado:', nuevoValor)
  },
)

watch(
  () => paquete.value,
  (nuevoValor) => {
    console.log('Paquete seleccionado:', nuevoValor)
  },
)

watch(
  () => sucursal.value,
  (nuevovalor) => {
    console.log('Sucursal: ', nuevovalor)
  },
)

watch(
  () => liquidador.value,
  (nuevovalor) => {
    console.log('Liquidador id_personal: ', nuevovalor)
  },
)

watch(
  () => habitacion.value,
  (nuevovalor) => {
    console.log('Tipo habitación (idServicio): ', nuevovalor)
  },
)

watch(
  () => cama.value,
  (nuevoValor) => {
    console.log('Cama seleccionada:', nuevoValor)
  },
)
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
          <!-- Paso 1: Seleccionar preinternamiento -->
          <div class="bg-slate-50/60 rounded-2xl p-6 sm:p-8 shadow-sm">
            <div class="mb-5 flex items-center gap-3">
              <span
                class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-[#1f6f74] shadow-sm"
              >
                <span
                  class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[#1f6f74] ring-1 ring-slate-200"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M8 7h10M8 12h10M8 17h10M4 7h.01M4 12h.01M4 17h.01"
                    />
                  </svg>
                </span>
                Paso 1: Seleccionar preinternamiento
              </span>
            </div>
            <br />

            <h2 class="mb-4 text-lg font-bold text-slate-900">Listado de preinternamiento</h2>

            <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table class="min-w-full text-sm text-left text-slate-700">
                <thead class="bg-slate-100 text-slate-700">
                  <tr>
                    <th class="px-4 py-3 font-extrabold text-slate-900">#</th>
                    <th class="px-4 py-3 font-extrabold text-slate-900">CtaCte</th>
                    <th class="px-4 py-3 font-extrabold text-slate-900">Paciente</th>
                    <th class="px-4 py-3 font-extrabold text-slate-900">Médico</th>
                    <th class="px-4 py-3 font-extrabold text-slate-900">Especialidad</th>
                    <th class="px-4 py-3 font-extrabold text-slate-900">Fecha Pre Int/Cia</th>
                    <th class="px-4 py-3 font-extrabold text-slate-900">Login</th>
                    <th class="px-4 py-3 font-extrabold text-slate-900 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="loading">
                    <td colspan="8" class="px-4 py-8 text-center text-slate-500">
                      Cargando preinternamientos pendientes...
                    </td>
                  </tr>
                  <tr v-else-if="internamientos.length === 0">
                    <td colspan="8" class="px-4 py-8 text-center text-slate-500">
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
                    <td class="px-4 py-3 font-black text-[#1f6f74]">{{ item.ctacte }}</td>
                    <td class="px-4 py-3">{{ item.paciente }}</td>
                    <td class="px-4 py-3">{{ item.medico }}</td>
                    <td class="px-4 py-3">{{ item.especialidad }}</td>
                    <td class="px-4 py-3">{{ item.fechaPreIntCia }}</td>
                    <td class="px-4 py-3">{{ item.login }}</td>
                    <td class="px-4 py-3 text-center">
                      <button
                        @click="selectPreinternamiento(item.ctacte, item.idInt)"
                        type="button"
                        class="inline-flex items-center gap-2 rounded-lg border border-sky-200 bg-white px-3.5 py-2 text-xs font-semibold text-sky-600 shadow-sm transition hover:bg-sky-50 hover:text-sky-700 hover:shadow"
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
                            d="M12 21a9 9 0 100-18 9 9 0 000 18z"
                          />
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M10 8l4 4-4 4"
                          />
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M14 12H8"
                          />
                        </svg>
                        Internar
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Paso 2: Detalles del preinternamiento seleccionado -->

          <div class="mt-10 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div class="border-b border-slate-200 bg-slate-50/80 px-5 sm:px-6 py-3">
              <span
                class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-[#1f6f74] shadow-sm"
              >
                <span
                  class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[#1f6f74] ring-1 ring-slate-200"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 12l2 2 4-4M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"
                    />
                  </svg>
                </span>
                Paso 2: Registro de internamiento
              </span>
            </div>

            <div v-if="apiCuentaPreintStore.detalleCuenta" class="p-5 sm:p-6 lg:p-8 space-y-8">
              <div>
                <h3 class="text-lg sm:text-xl font-bold text-slate-900 mb-5">
                  Detalles de la cuenta
                </h3>
                <div
                  class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-8 rounded-2xl border border-slate-100 bg-slate-50/70 p-5 sm:p-6"
                >
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="2" y="7" width="20" height="10" rx="2" />
                        <path d="M2 10h20" />
                      </svg>
                    </span>
                    <span class="font-semibold">CtaCte:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.numeroCuenta
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                      </svg>
                    </span>
                    <span class="font-semibold">Fecha Inicio:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.fechaInicio
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 20c0-4 8-4 8-4s8 0 8 4" />
                      </svg>
                    </span>
                    <span class="font-semibold">Paciente:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.paciente
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="4" y="4" width="16" height="16" rx="2" />
                        <circle cx="12" cy="10" r="3" />
                        <path d="M6 18c0-2 4-3 6-3s6 1 6 3" />
                      </svg>
                    </span>
                    <span class="font-semibold">Titular:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.titular
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="3" y="7" width="18" height="13" rx="2" />
                        <path d="M16 3v4M8 3v4M3 10h18" />
                      </svg>
                    </span>
                    <span class="font-semibold">Compañía:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.compania
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <path d="M9 9h6M9 15h6" />
                      </svg>
                    </span>
                    <span class="font-semibold">Empresa:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.empresa
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M8 12l2 2 4-4" />
                      </svg>
                    </span>
                    <span class="font-semibold">Plan:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.plan
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span class="font-semibold">Atención:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.atencion
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4M12 8h.01" />
                      </svg>
                    </span>
                    <span class="font-semibold">Código GGSS:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.codigoGGSS
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          d="M17 18a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v9a2 2 0 002 2h10z"
                        />
                      </svg>
                    </span>
                    <span class="font-semibold">Límite:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.limite
                    }}</span>
                  </div>
                </div>
              </div>

              <br />

              <!-- Frormulario preinternamiento-->
              <div>
                <h3 class="text-lg sm:text-xl font-bold text-[#1f6f74] mb-5">
                  Formulario de Internamiento
                </h3>
                <form class="space-y-6" @submit.prevent="onSeguirClick">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <label class="block text-slate-700 font-semibold mb-2">Especialidad</label>
                      <div class="relative">
                        <input
                          type="text"
                          v-model="especialidadInput"
                          @focus="especialidadDropdown = true"
                          @input="especialidadDropdown = true"
                          @blur="() => setTimeout(() => (especialidadDropdown = false), 150)"
                          class="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-[#3F8F94] shadow-sm transition"
                          placeholder="Ej: Medicina Interna"
                          autocomplete="off"
                          required
                        />
                        <ul
                          v-if="
                            especialidadDropdown &&
                            especialidadInput &&
                            especialidadesFiltradas.length
                          "
                          class="absolute z-10 w-full bg-white border border-slate-200 rounded-xl mt-1 max-h-60 overflow-y-auto shadow-lg"
                        >
                          <li
                            v-for="esp in especialidadesFiltradas"
                            :key="esp.idEspecialidad"
                            @mousedown.prevent="seleccionarEspecialidad(esp)"
                            class="px-4 py-2 cursor-pointer hover:bg-[#eaf6f7] transition"
                          >
                            {{ esp.nombre }}
                          </li>
                        </ul>
                      </div>
                    </div>
                    <div>
                      <label class="block text-slate-700 font-semibold mb-2">Médico</label>
                      <div class="relative">
                        <input
                          type="text"
                          v-model="medicoInput"
                          @focus="medicoDropdown = true"
                          @input="medicoDropdown = true"
                          @blur="() => setTimeout(() => (medicoDropdown = false), 150)"
                          class="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-[#3F8F94] shadow-sm transition"
                          placeholder="Nombre del médico"
                          autocomplete="off"
                          required
                        />
                        <ul
                          v-if="medicoDropdown && medicoInput && medicosFiltrados.length"
                          class="absolute z-10 w-full bg-white border border-slate-200 rounded-xl mt-1 max-h-60 overflow-y-auto shadow-lg"
                        >
                          <li
                            v-for="med in medicosFiltrados"
                            :key="med.idPersonal"
                            @mousedown.prevent="seleccionarMedico(med)"
                            class="px-4 py-2 cursor-pointer hover:bg-[#eaf6f7] transition"
                          >
                            {{ med.nombre }}
                          </li>
                        </ul>
                      </div>
                    </div>
                    <div>
                      <label class="block text-slate-700 font-semibold mb-2"
                        >Tipo Internamiento</label
                      >
                      <select
                        v-model="tipoInternamiento"
                        class="w-full rounded-xl border border-slate-300 px-4 py-3 shadow-sm transition outline-none focus:border-[#3F8F94]"
                        required
                      >
                        <option value="">Elija</option>
                        <option :value="1">Quirúrgico</option>
                        <option :value="2">Tratamiento médico</option>
                        <option :value="3">Obstétrico</option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-slate-700 font-semibold mb-2">Paquete</label>
                      <select
                        v-model="paquete"
                        class="w-full rounded-xl border border-slate-300 px-4 py-3 shadow-sm transition outline-none focus:border-[#3F8F94]"
                        required
                      >
                        <option value="">Elija</option>
                        <option value="S">Si</option>
                        <option value="N">No</option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-slate-700 font-semibold mb-2">Sede</label>
                      <select
                        v-model="sucursal"
                        class="w-full rounded-xl border border-slate-300 px-4 py-3 shadow-sm transition outline-none focus:border-[#3F8F94]"
                        required
                      >
                        <option value="">Elegir</option>
                        <option
                          v-for="s in sucursalStore.sucursales"
                          :key="s.numero"
                          :value="s.numero"
                        >
                          {{ s.nombre }}
                        </option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-slate-700 font-semibold mb-2"
                        >Liquidador de CtaCte</label
                      >
                      <select
                        v-model="liquidador"
                        class="w-full rounded-xl border border-slate-300 px-4 py-3 shadow-sm transition outline-none focus:border-[#3F8F94]"
                        required
                      >
                        <option value="">Elegir</option>
                        <option
                          v-for="l in liquidadorStore.liquidadores"
                          :key="l.idPersonal"
                          :value="l.idPersonal"
                        >
                          {{ l.nombre }}
                        </option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-slate-700 font-semibold mb-2"
                        >Fecha Internamiento</label
                      >
                      <input
                        type="date"
                        v-model="fechaInternamiento"
                        class="w-full rounded-xl border border-slate-300 px-4 py-3 shadow-sm transition outline-none focus:border-[#3F8F94]"
                      />
                    </div>
                    <div>
                      <label class="block text-slate-700 font-semibold mb-2">Hora</label>
                      <div class="flex items-center gap-2">
                        <input
                          type="time"
                          v-model="horaInternamiento"
                          class="rounded-xl border border-slate-300 px-4 py-3 shadow-sm transition outline-none focus:border-[#3F8F94]"
                        />
                        <span class="text-slate-500 text-sm">0-24 horas</span>
                      </div>
                    </div>
                    <div>
                      <label class="block text-slate-700 font-semibold mb-2"
                        >Nro. Habitación (sala)</label
                      >
                      <input
                        type="text"
                        v-model="nroHabitacion"
                        class="w-full rounded-xl border border-slate-300 px-4 py-3 shadow-sm transition outline-none focus:border-[#3F8F94]"
                      />
                    </div>
                    <div>
                      <label class="block text-slate-700 font-semibold mb-2">Tipo Habitación</label>
                      <select
                        v-model="habitacion"
                        class="w-full rounded-xl border border-slate-300 px-4 py-3 shadow-sm transition outline-none focus:border-[#3F8F94]"
                        required
                      >
                        <option value="">Elija</option>
                        <option
                          v-for="h in tipoHabitacionStore.habitaciones"
                          :key="h.idServicio"
                          :value="h.idServicio"
                        >
                          {{ h.nombre }}
                        </option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-slate-700 font-semibold mb-2">Cama</label>
                      <select
                        v-model="cama"
                        class="w-full rounded-xl border border-slate-300 px-4 py-3 shadow-sm transition outline-none focus:border-[#3F8F94]"
                        required
                      >
                        <option value="">Elija habitación</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                      </select>
                    </div>
                  </div>

                  <br />
                  <div class="mt-10">
                    <h4 class="mb-4 font-bold text-slate-700">Datos del Responsable</h4>
                    <br />
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div>
                        <label class="block text-slate-700 font-semibold mb-2">Nombre</label>
                        <input
                          type="text"
                          v-model="nombreResponsable"
                          class="w-full rounded-xl border border-slate-300 px-4 py-3 shadow-sm transition outline-none focus:border-[#3F8F94]"
                          required
                        />
                      </div>
                      <div>
                        <label class="block text-slate-700 font-semibold mb-2">Dirección</label>
                        <input
                          type="text"
                          v-model="direccionResponsable"
                          class="w-full rounded-xl border border-slate-300 px-4 py-3 shadow-sm transition outline-none focus:border-[#3F8F94]"
                          required
                        />
                      </div>
                      <div>
                        <label class="block text-slate-700 font-semibold mb-2">Teléfono</label>
                        <input
                          type="text"
                          v-model="telefonoResponsable"
                          class="w-full rounded-xl border border-slate-300 px-4 py-3 shadow-sm transition outline-none focus:border-[#3F8F94]"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <br />
                  <div class="flex justify-end mt-12">
                    <button
                      type="submit"
                      :disabled="apiInternamientoStore.loading"
                      class="rounded-xl bg-linear-to-r from-[#3F8F94] to-[#5bb6b9] text-white px-10 py-3 text-lg font-bold shadow-lg hover:from-[#357c80] hover:to-[#3F8F94] transition"
                    >
                      Seguir
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { buscarPacienteStore } from '@/stores/buscarpaciente.store'
import { especialidadesStore } from '@/stores/especialidad.store'
import { medicosStore } from '@/stores/medico.store'
import { sucursalesStore } from '@/stores/sucursal.store'
import { liquidadoresStore } from '@/stores/liquidador.store'
import { primerformularioStore } from '@/stores/preinternamiento/primerformulario.store'
import { segundoformulariodetalleStore } from '@/stores/preinternamiento/segundoformulariodetalle.store'
import { verpreintdiagnosticoStore } from '@/stores/preinternamiento/verpreintdiagnostico.store'
import IngresarDiagnosticoModal from '@/components/admin/IngresarDiagnosticoModal.vue'
import { errorAlert, confirmAlert } from '@/utils/alert'

const activeSearchTab = ref('paciente')
const paso = ref(1) // 1: búsqueda, 2: primer formulario, 3: segundo formulario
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
  // Si la búsqueda fue completa y hay detalle, pasar a paso 2
  if (
    formPaciente.value.apepat &&
    formPaciente.value.apemat &&
    formPaciente.value.nombres &&
    store.detalle
  ) {
    paso.value = 2
    aplicarPaso2DesdeBusqueda()
  }
  console.log('Detalle después de buscar por cuenta:', store.detalle)
}

async function buscarPorCuenta() {
  const payload = { modo: 'CUENTA', numeroCuenta: formCuenta.value.numeroCuenta }
  await store.buscarpaciente(payload)
  // Si encuentra detalle, pasar a paso 2
  if (store.detalle) {
    paso.value = 2
    aplicarPaso2DesdeBusqueda()
  }
  console.log('Detalle después de buscar por cuenta:', store.detalle)
}

async function seleccionarPaciente(paciente) {
  const pacientesPrevios = [...store.pacientes]
  const payload = {
    modo: 'PACIENTE',
    apepat: paciente.apepat,
    apemat: paciente.apemat,
    nombres: paciente.nombres,
  }
  await store.buscarpaciente(payload)
  // Restaurar la lista si se limpió
  if (store.pacientes.length === 0) {
    store.pacientes = pacientesPrevios
  }
  if (store.detalle) {
    paso.value = 2
    aplicarPaso2DesdeBusqueda()
  }
  console.log('Detalle después de buscar por cuenta:', store.detalle)
}

function aplicarPaso2DesdeBusqueda() {
  const detalle = store.detalle || {}

  tipoInternamiento.value = String(detalle.tipoInt || '')
  paquete.value = String(detalle.paquetePreinternamiento || '')
  sucursal.value = String(detalle.sucursal || '')
  liquidador.value = String(detalle.idLiqUser || '')

  const especialidadEncontrada = especialidadStore.especialidades.find(
    (e) => String(e.idEspecialidad) === String(detalle.idEspecialidad || ''),
  )

  if (especialidadEncontrada) {
    especialidadStore.especialidadSelected = especialidadEncontrada
    especialidadInput.value = especialidadEncontrada.nombre || ''
  } else {
    especialidadStore.especialidadSelected = detalle.idEspecialidad
      ? { idEspecialidad: detalle.idEspecialidad, nombre: '' }
      : null
    especialidadInput.value = ''
  }

  const medicoEncontrado = medicoStore.medicos.find(
    (m) => String(m.idPersonal) === String(detalle.idMedico || ''),
  )

  if (medicoEncontrado) {
    medicoStore.medicoSelected = medicoEncontrado
    medicoInput.value = medicoEncontrado.nombre || ''
  } else {
    medicoStore.medicoSelected = detalle.idMedico
      ? { idPersonal: detalle.idMedico, nombre: '' }
      : null
    medicoInput.value = ''
  }

  formResponsable.value = {
    nombre: detalle.responsableNombre || detalle.titular || '',
    direc: detalle.responsableDirec || '',
    fono: detalle.responsableFono || '',
  }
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

function formatearFecha(fecha) {
  if (!fecha) return ''

  const texto = String(fecha).trim()

  // Si ya viene como dd/mm/yyyy desde backend, se muestra tal cual.
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(texto)) {
    return texto
  }

  const fechaParseada = new Date(texto)
  if (Number.isNaN(fechaParseada.getTime())) {
    return ''
  }

  return fechaParseada.toLocaleDateString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

//LISTA ESPECIALIDADES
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

onMounted(() => {
  if (especialidadStore.especialidades.length === 0) {
    especialidadStore.getEspecialidad()
  }
})

function seleccionarEspecialidad(esp) {
  especialidadInput.value = esp.nombre
  especialidadStore.especialidadSelected = esp
  especialidadDropdown.value = false

  console.log('Especialidad seleccionada:', esp)
}

//LISTA MÉDICOS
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

onMounted(() => {
  if (medicoStore.medicos.length === 0) {
    medicoStore.getMedico()
  }
})

function seleccionarMedico(med) {
  medicoInput.value = med.nombre
  medicoStore.medicoSelected = med
  medicoDropdown.value = false
  console.log('Médico seleccionado:', med)
}

//Verificar el tipo de internamiento y paquete
const tipoInternamiento = ref('')
const paquete = ref('')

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

//SUCURSALES
const sucursalStore = sucursalesStore()
onMounted(() => {
  if (sucursalStore.sucursales.length === 0) {
    sucursalStore.getSucursal()
  }
})

const sucursal = ref('')
watch(
  () => sucursal.value,
  (nuevovalor) => {
    console.log('Sucursal: ', nuevovalor)
  },
)

//LIQUIDADOR
const liquidadorStore = liquidadoresStore()
onMounted(() => {
  if (liquidadorStore.liquidadores.length === 0) {
    liquidadorStore.getLiquidador()
  }
})

const liquidador = ref('')
watch(
  () => liquidador.value,
  (nuevovalor) => {
    console.log('Liquidador id_personal: ', nuevovalor)
  },
)

const registroStore = primerformularioStore()
const segundoDetalleStore = segundoformulariodetalleStore()
const diagnosticoListadoStore = verpreintdiagnosticoStore()
const mostrarModalDiagnostico = ref(false)
const formResponsable = ref({
  nombre: '',
  direc: '',
  fono: '',
})

function abrirModalDiagnostico() {
  mostrarModalDiagnostico.value = true
}

function cerrarModalDiagnostico() {
  mostrarModalDiagnostico.value = false
}

async function cargarDiagnosticos(idInt) {
  if (!idInt) return
  await diagnosticoListadoStore.getpreintdiagnostico(idInt)
}

function normalizarFechaInput(fecha) {
  if (!fecha) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return fecha

  const match = fecha.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (match) {
    return `${match[3]}-${match[2]}-${match[1]}`
  }
  return ''
}

watch(
  () => store.detalle,
  (detalle) => {
    if (detalle?.titular && !formResponsable.value.nombre) {
      formResponsable.value.nombre = detalle.titular
    }
  },
  { immediate: true },
)

async function registrarPrimerFormulario() {
  if (!store.detalle?.idCtacte) {
    errorAlert('Primero selecciona una cuenta válida')
    return
  }

  if (!especialidadStore.especialidadSelected) {
    errorAlert('Selecciona una especialidad')
    return
  }

  if (!medicoStore.medicoSelected) {
    errorAlert('Selecciona un médico')
    return
  }

  if (!tipoInternamiento.value) {
    errorAlert('Selecciona el tipo de internamiento')
    return
  }

  if (!paquete.value) {
    errorAlert('Selecciona si es paquete o no')
    return
  }

  if (!sucursal.value) {
    errorAlert('Selecciona una sede')
    return
  }

  if (!liquidador.value) {
    errorAlert('Selecciona un liquidador')
    return
  }

  const payload = {
    internamiento: {
      idInt: String(store.detalle?.idIntActivo || ''),
      idCtacte: store.detalle.idCtacte,
      idMedico: medicoStore.medicoSelected.idPersonal,
      idEspecialidad: especialidadStore.especialidadSelected.idEspecialidad,
      tipoInt: String(tipoInternamiento.value),
      sucursal: String(sucursal.value),
      paquete: paquete.value,
    },
    responsable: {
      nombre: formResponsable.value.nombre,
      direc: formResponsable.value.direc,
      fono: formResponsable.value.fono,
    },
    idLiqUser: String(liquidador.value),
  }

  const resultado = await registroStore.registrarPrimerFormulario(payload)
  const idInt = resultado?.idInt || registroStore.idIntGenerado

  if (!idInt) {
    errorAlert('No se recibió idInt desde el registro completo')
    return
  }

  const detalle = await segundoDetalleStore.obtenerDetalleSegundoFormulario(idInt)
  if (!detalle) {
    errorAlert('Se registró, pero no se pudo cargar el detalle del segundo formulario')
    return
  }

  paso.value = 3
  await cargarDiagnosticos(idInt)
}

//FINALIZAR PREINTERNAMIENTO
async function finalizarPreinternamientoActual() {
  const idInt = String(segundoDetalleStore.detalle?.idInt || registroStore.idIntGenerado || '')
  const idCtacte = String(store.detalle?.idCtacte || '')

  const ok = await diagnosticoListadoStore.finalizarPreinternamiento(idInt, idCtacte)
  if (ok) {
    paso.value = 1
    mostrarModalDiagnostico.value = false
  }
}

// ELIMIMAR DIAGNÓSTICO
async function eliminarDiagnostico(diag) {
  const idInt = String(
    diag?.idInt || segundoDetalleStore.detalle?.idInt || registroStore.idIntGenerado || '',
  )
  const idDiag = String(diag?.idDiag || '')

  if (!idInt || !idDiag) {
    errorAlert('Falta idInt o idDiag para eliminar')
    return
  }

  const confirm = await confirmAlert(
    'Eliminar diagnóstico',
    '¿Seguro de eliminar este diagnóstico?',
  )
  if (!confirm.isConfirmed) return

  const ok = await diagnosticoListadoStore.eliminarPreintDiagnostico(idInt, idDiag)
  if (ok) {
    await cargarDiagnosticos(idInt)
  }
}
</script>

<template>
  <section
    class="w-full min-h-screen bg-linear-to-br from-[#eaf6f7] to-[#f8fafc] py-8 px-2 sm:px-6"
  >
    <div class="w-full px-0">
      <div
        class="rounded-3xl border border-slate-100 bg-white shadow-2xl p-0 overflow-hidden w-full transition-all duration-300"
      >
        <!-- Header principal -->
        <div
          class="bg-linear-to-r from-[#3F8F94] to-[#5bb6b9] px-8 py-10 flex flex-col gap-2 sm:gap-4 sm:flex-row sm:items-center sm:justify-between shadow-lg"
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

        <!-- Paso 1: búsqueda -->
        <div v-if="paso === 1" id="paso1">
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
                @click="
                  () => {
                    activeSearchTab = 'cuenta'
                    limpiarBusqueda()
                  }
                "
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
                    :disabled="
                      store.loading ||
                      (!formPaciente.apepat && !formPaciente.apemat && !formPaciente.nombres)
                    "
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
                    @click="buscarPorCuenta"
                    :disabled="store.loading"
                    class="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#3F8F94] px-6 text-sm font-semibold text-white transition hover:bg-[#357c80] sm:ml-2 sm:w-auto"
                  >
                    Buscar cuenta
                  </button>
                </div>
              </article>
            </div>
          </div>
        </div>
        <div class="my-10 h-px bg-slate-200"></div>

        <!-- Tabla de resultados solo en búsqueda parcial y paso 1 -->
        <div
          v-if="
            paso === 1 &&
            activeSearchTab === 'paciente' &&
            store.pacientes.length > 0 &&
            !(formPaciente.apepat && formPaciente.apemat && formPaciente.nombres)
          "
          class="rounded-2xl border border-slate-200 bg-white mt-8 mb-10 shadow-lg"
        >
          <div
            class="border-b border-slate-200 px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
          >
            <div>
              <h3 class="text-lg font-semibold text-[#3F8F94]">Resultados de búsqueda</h3>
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
                        @click="seleccionarPaciente(paciente)"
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

        <!-- Paso 2 y 3 -->
        <div v-if="paso >= 2" id="paso2">
          <div class="flex items-center justify-between gap-3 px-8 pt-8 mb-2">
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
              {{ paso === 2 ? 'Paso 2: Registro de pre-internamiento' : 'Paso 3: Diagnósticos' }}
            </span>

            <button
              type="button"
              class="px-4 py-2 rounded-lg border border-[#3F8F94] text-[#3F8F94] bg-white hover:bg-[#eaf6f7] transition font-semibold flex items-center gap-2 shadow-sm"
              @click="paso = 1"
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
              Volver a búsqueda
            </button>
          </div>
          <!-- Detalles de cuenta y formulario de Pre Internamiento (solo diseño, datos estáticos) -->
          <div class="px-8 py-8">
            <h2 v-if="paso === 2" class="text-2xl font-bold text-slate-900 mb-6">
              Detalles de la cuenta
            </h2>
            <br v-if="paso === 2" />
            <!-- Datos de cuenta -->
            <div
              v-if="paso === 2 && store.detalle"
              class="bg-slate-50 rounded-xl shadow-sm p-6 mb-8 py-8"
            >
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-8">
                <!-- CtaCte -->
                <div class="flex items-center gap-3">
                  <span class="text-[#3F8F94]">
                    <!-- Credit Card Icon -->
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      viewBox="0 0 24 24"
                    >
                      <rect x="2" y="7" width="20" height="10" rx="2" />
                      <path d="M2 10h20" />
                    </svg>
                  </span>
                  <span class="font-semibold text-slate-700">CtaCte:</span>
                  <span class="ml-1 font-bold text-[#3F8F94]">{{
                    store.detalle.numeroCuenta
                  }}</span>
                </div>
                <!-- Fecha Inicio -->
                <div class="flex items-center gap-3">
                  <span class="text-[#3F8F94]">
                    <!-- Calendar Icon -->
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      viewBox="0 0 24 24"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <path d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                  </span>
                  <span class="font-semibold text-slate-700">Fecha Inicio:</span>
                  <span class="ml-1 font-bold text-[#3F8F94]">{{
                    formatearFecha(store.detalle.fechaInicio)
                  }}</span>
                </div>
                <!-- Paciente -->
                <div class="flex items-center gap-3">
                  <span class="text-[#3F8F94]">
                    <!-- User Icon -->
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      viewBox="0 0 24 24"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-4 8-4 8-4s8 0 8 4" />
                    </svg>
                  </span>
                  <span class="font-semibold text-slate-700">Paciente:</span>
                  <span class="ml-1 font-bold text-[#3F8F94]">{{ store.detalle.paciente }}</span>
                </div>
                <!-- Titular -->
                <div class="flex items-center gap-3">
                  <span class="text-[#3F8F94]">
                    <!-- Identification Icon -->
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      viewBox="0 0 24 24"
                    >
                      <rect x="4" y="4" width="16" height="16" rx="2" />
                      <circle cx="12" cy="10" r="3" />
                      <path d="M6 18c0-2 4-3 6-3s6 1 6 3" />
                    </svg>
                  </span>
                  <span class="font-semibold text-slate-700">Titular:</span>
                  <span class="ml-1 font-bold text-[#3F8F94]">{{ store.detalle.titular }}</span>
                </div>
                <!-- Compañía -->
                <div class="flex items-center gap-3">
                  <span class="text-[#3F8F94]">
                    <!-- Building Icon -->
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      viewBox="0 0 24 24"
                    >
                      <rect x="3" y="7" width="18" height="13" rx="2" />
                      <path d="M16 3v4M8 3v4M3 10h18" />
                    </svg>
                  </span>
                  <span class="font-semibold text-slate-700">Compañía:</span>
                  <span class="ml-1 font-bold text-[#3F8F94]">{{ store.detalle.compania }}</span>
                </div>
                <!-- Empresa -->
                <div class="flex items-center gap-3">
                  <span class="text-[#3F8F94]">
                    <!-- Office Icon -->
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      viewBox="0 0 24 24"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <path d="M9 9h6M9 15h6" />
                    </svg>
                  </span>
                  <span class="font-semibold text-slate-700">Empresa:</span>
                  <span class="ml-1 font-bold text-[#3F8F94]">{{ store.detalle.empresa }}</span>
                </div>
                <!-- Plan -->
                <div class="flex items-center gap-3">
                  <span class="text-[#3F8F94]">
                    <!-- Badge Icon -->
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      viewBox="0 0 24 24"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M8 12l2 2 4-4" />
                    </svg>
                  </span>
                  <span class="font-semibold text-slate-700">Plan:</span>
                  <span class="ml-1 font-bold text-[#3F8F94]">{{ store.detalle.plan }}</span>
                </div>
                <!-- Atención -->
                <div class="flex items-center gap-3">
                  <span class="text-[#3F8F94]">
                    <!-- Check Icon -->
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span class="font-semibold text-slate-700">Atención:</span>
                  <span class="ml-1 font-bold text-[#3F8F94]">{{ store.detalle.atencion }}</span>
                </div>
                <!-- Código GGSS -->
                <div class="flex items-center gap-3">
                  <span class="text-[#3F8F94]">
                    <!-- Info Icon -->
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      viewBox="0 0 24 24"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 16v-4M12 8h.01" />
                    </svg>
                  </span>
                  <span class="font-semibold text-slate-700">Código GGSS:</span>
                  <span class="ml-1 font-bold text-[#3F8F94]">{{ store.detalle.codigoGgss }}</span>
                </div>
                <!-- Consumo actual -->
                <div class="flex items-center gap-3">
                  <span class="text-[#3F8F94]">
                    <!-- Trending Down Icon -->
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M17 18a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v9a2 2 0 002 2h10z"
                      />
                    </svg>
                  </span>
                  <span class="font-semibold text-slate-700">Consumo actual:</span>
                  <span class="ml-1 font-bold text-[#3F8F94]">{{
                    store.detalle.consumoActual
                  }}</span>
                </div>
                <!-- Limite-->
                <div class="flex items-center gap-3">
                  <span class="text-[#3F8F94]">
                    <!-- Trending Down Icon -->
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M17 18a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v9a2 2 0 002 2h10z"
                      />
                    </svg>
                  </span>
                  <span class="font-semibold text-slate-700">Límite:</span>
                  <span class="ml-1 font-bold text-[#3F8F94]">{{ store.detalle.limite }}</span>
                </div>
              </div>
            </div>

            <br /><br />
            <div class="mt-10" v-if="paso >= 2">
              <!-- Primer formulario preinternamiento-->
              <div class="bg-white rounded-2xl shadow-lg p-10" v-if="paso === 2">
                <h2 class="text-2xl font-bold text-[#3F8F94] mb-8">
                  Formulario de Pre Internamiento
                </h2>
                <form class="space-y-10" @submit.prevent="registrarPrimerFormulario">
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
                        class="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-[#3F8F94] shadow-sm transition"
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
                        class="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-[#3F8F94] shadow-sm transition"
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
                        class="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-[#3F8F94] shadow-sm transition"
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
                        class="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-[#3F8F94] shadow-sm transition"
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
                  </div>
                  <br />
                  <div class="mt-10">
                    <h3 class="font-bold text-slate-700 mb-4">Datos del Responsable</h3>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div>
                        <label class="block text-slate-700 font-semibold mb-2">Nombre</label>
                        <input
                          type="text"
                          v-model="formResponsable.nombre"
                          class="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-[#3F8F94] shadow-sm transition"
                          placeholder="Nombre responsable"
                          required
                        />
                      </div>
                      <div>
                        <label class="block text-slate-700 font-semibold mb-2">Dirección</label>
                        <input
                          type="text"
                          v-model="formResponsable.direc"
                          class="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-[#3F8F94] shadow-sm transition"
                          placeholder="Dirección de casa"
                          required
                        />
                      </div>
                      <div>
                        <label class="block text-slate-700 font-semibold mb-2">Teléfono</label>
                        <input
                          type="text"
                          v-model="formResponsable.fono"
                          class="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-[#3F8F94] shadow-sm transition"
                          placeholder="Número de teléfono"
                          required
                        />
                      </div>
                    </div>
                  </div>
                  <br />
                  <div class="flex justify-end mt-12">
                    <button
                      type="submit"
                      :disabled="registroStore.loading"
                      class="rounded-xl bg-linear-to-r from-[#3F8F94] to-[#5bb6b9] text-white px-10 py-3 text-lg font-bold shadow-lg hover:from-[#357c80] hover:to-[#3F8F94] transition"
                    >
                      Seguir
                    </button>
                  </div>
                </form>
              </div>

              <!--Segundo formulario preinternamiento-->
              <div
                class="mt-8 rounded-2xl border border-[#3F8F94]/20 bg-white shadow-xl overflow-hidden"
                v-if="paso === 3"
              >
                <div
                  class="bg-linear-to-r from-[#3F8F94]/10 to-[#5bb6b9]/10 border-b border-[#3F8F94]/20 px-6 sm:px-8 py-4"
                >
                  <p class="text-lg text-slate-600 mt-1">
                    Resumen del preinternamiento y sección de diagnósticos
                  </p>
                </div>

                <div class="p-6 sm:p-8">
                  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                    <div class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm">
                      <p class="text-xs uppercase tracking-wide text-slate-500">
                        Proc. Pre Intern.
                      </p>
                      <p class="text-base sm:text-lg font-bold text-slate-800 mt-1">
                        {{ formatearFecha(segundoDetalleStore.detalle?.fechaPre) || '-' }}
                      </p>
                    </div>
                    <div class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm">
                      <p class="text-xs uppercase tracking-wide text-slate-500">Especialidad</p>
                      <p class="text-base sm:text-lg font-bold text-slate-800 mt-1">
                        {{ segundoDetalleStore.detalle?.especialidad?.trim() || '-' }}
                      </p>
                    </div>
                    <div
                      class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm md:col-span-2 lg:col-span-1"
                    >
                      <p class="text-xs uppercase tracking-wide text-slate-500">Médico</p>
                      <p class="text-base sm:text-lg font-bold text-slate-800 mt-1 truncate">
                        {{ segundoDetalleStore.detalle?.medico?.trim() || '-' }}
                      </p>
                    </div>
                  </div>

                  <br />
                  <div
                    class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
                  >
                    <div class="px-4 sm:px-5 py-4 bg-[#f6fbfb] border-b border-slate-200">
                      <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                        <div class="justify-self-start">
                          <button
                            type="button"
                            class="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:border-[#3F8F94] hover:text-[#2f6f73] hover:bg-[#f0f8f8] transition"
                            @click="paso = 2"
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
                            Retroceder
                          </button>
                        </div>

                        <h4 class="text-base font-bold text-slate-800 text-center">Diagnósticos</h4>

                        <div class="justify-self-end">
                          <button
                            type="button"
                            @click="abrirModalDiagnostico"
                            class="inline-flex items-center gap-2 rounded-xl bg-[#3F8F94] px-4 py-2 text-sm font-semibold text-white shadow-md ring-1 ring-[#3F8F94]/20 transition hover:bg-[#357c80] hover:shadow-lg"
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
                                d="M12 4v16m8-8H4"
                              />
                            </svg>
                            Añadir
                          </button>
                        </div>
                      </div>
                    </div>

                    <table class="w-full text-sm">
                      <thead class="bg-slate-50 text-slate-700">
                        <tr>
                          <th class="px-4 py-3 border-b border-slate-200 text-left font-semibold">
                            Fecha
                          </th>
                          <th class="px-4 py-3 border-b border-slate-200 text-left font-semibold">
                            Médico
                          </th>
                          <th class="px-4 py-3 border-b border-slate-200 text-left font-semibold">
                            Especialidad
                          </th>
                          <th class="px-4 py-3 border-b border-slate-200 text-left font-semibold">
                            Tipo
                          </th>
                          <th class="px-4 py-3 border-b border-slate-200 text-left font-semibold">
                            Diagnóst.
                          </th>
                          <th class="px-4 py-3 border-b border-slate-200 text-center font-semibold">
                            Acciones
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="diag in diagnosticoListadoStore.preintdiagnosticos"
                          :key="diag.idDiag"
                          class="hover:bg-slate-50 transition"
                        >
                          <td class="px-4 py-3 border-b border-slate-200">{{ diag.fecha }}</td>
                          <td class="px-4 py-3 border-b border-slate-200">{{ diag.medico }}</td>
                          <td class="px-4 py-3 border-b border-slate-200">{{ diag.esp }}</td>
                          <td class="px-4 py-3 border-b border-slate-200">{{ diag.tipo }}</td>
                          <td class="px-4 py-3 border-b border-slate-200">{{ diag.cie10 }}</td>
                          <td class="px-4 py-3 border-b border-slate-200 text-center">
                            <button
                              type="button"
                              @click="eliminarDiagnostico(diag)"
                              class="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 hover:text-rose-700 hover:shadow"
                              :title="`Eliminar diagnóstico ${diag.idDiag}`"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                class="h-4 w-4 shrink-0"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                              >
                                <path
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m-8 0h8m-9 0 1 14a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-14m-9 0h6m-5 4v6m4-6v6"
                                />
                              </svg>
                              <span>Eliminar</span>
                            </button>
                          </td>
                        </tr>
                        <tr v-if="!diagnosticoListadoStore.preintdiagnosticos.length">
                          <td colspan="6" class="px-4 py-12 text-center text-slate-500 bg-white">
                            Aún no hay diagnósticos registrados.
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <div
                      v-if="diagnosticoListadoStore.preintdiagnosticos.length"
                      class="flex justify-center border-t border-slate-200 bg-white px-4 sm:px-5 py-4"
                    >
                      <button
                        type="button"
                        @click="finalizarPreinternamientoActual"
                        :disabled="diagnosticoListadoStore.loading"
                        class="inline-flex items-center gap-2 rounded-xl bg-[#3F8F94] px-5 py-3 text-sm font-bold text-white shadow hover:bg-[#357c80] transition"
                      >
                        Finalizar preinternamiento
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <IngresarDiagnosticoModal
    v-if="mostrarModalDiagnostico"
    :initial-values="{
      idInt: segundoDetalleStore.detalle?.idInt || registroStore.idIntGenerado || '',
      fechaInternamiento: normalizarFechaInput(segundoDetalleStore.detalle?.fechaPre),
      especialidadNombre: segundoDetalleStore.detalle?.especialidad || especialidadInput,
      especialidadId: especialidadStore.especialidadSelected?.idEspecialidad || '',
      medicoNombre: segundoDetalleStore.detalle?.medico || medicoInput,
      medicoId:
        segundoDetalleStore.detalle?.idMedico || medicoStore.medicoSelected?.idPersonal || '',
    }"
    @close="cerrarModalDiagnostico"
    @submit="
      async () => {
        await cargarDiagnosticos(
          segundoDetalleStore.detalle?.idInt || registroStore.idIntGenerado || '',
        )
      }
    "
  />
</template>

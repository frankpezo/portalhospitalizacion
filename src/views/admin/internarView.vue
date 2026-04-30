<script setup>
import { onMounted, ref, watch, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { successAlert, errorAlert, confirmAlert } from '@/utils/alert'

import { internamientoStore } from '@/stores/internamiento/internamiento.store'
import { cuentaPreIntPendientesStore } from '@/stores/internamiento/cuenta.store'
import { segundoformulariodetalleStore } from '@/stores/preinternamiento/segundoformulariodetalle.store'
import { verpreintdiagnosticoStore } from '@/stores/preinternamiento/verpreintdiagnostico.store'
import { medicosStore } from '@/stores/medico.store'
import { especialidadesStore } from '@/stores/especialidad.store'
import { sucursalesStore } from '@/stores/sucursal.store'
import { liquidadoresStore } from '@/stores/liquidador.store'
import { tipohabitacionesStore } from '@/stores/tipoHabitacion.store'
import { edicionInternamientoStore } from '@/stores/internamiento/edicionInternamiento.store'

// Control de pasos
const paso = ref(1)

function retrocederPaso() {
  if (paso.value > 1) paso.value--
}

// Vistas y pestañas
const activeView = ref('preinternamiento')
const activeSearchTab = ref('paciente')

// Modal diagnóstico
import IngresarDiagnosticoModal from '@/components/admin/IngresarDiagnosticoModal.vue'
const mostrarModalDiagnostico = ref(false)

function abrirModalDiagnostico() {
  mostrarModalDiagnostico.value = true
}
function cerrarModalDiagnostico() {
  mostrarModalDiagnostico.value = false
}

// Stores principales
const apiInternamientoStore = internamientoStore()
const { internamientos, loading } = storeToRefs(apiInternamientoStore)
const apiCuentaPreintStore = cuentaPreIntPendientesStore()
const apiFormularioDetalleStore = segundoformulariodetalleStore()
const diagnosticoListadoStore = verpreintdiagnosticoStore()
const editInternamientoStore = edicionInternamientoStore()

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

// Cama
const cama = ref('')

// ── Búsqueda y paginación PASO 1 (preinternamientos)
const listaBusqueda = ref('')
const listaPaginaActual = ref(1)
const listaPorPagina = 10

const listaFiltrada = computed(() => {
  const q = listaBusqueda.value.toLowerCase().trim()
  if (!q) return internamientos.value
  return internamientos.value.filter(
    (i) =>
      i.ctacte?.toLowerCase().includes(q) ||
      i.paciente?.toLowerCase().includes(q) ||
      i.medico?.toLowerCase().includes(q) ||
      i.especialidad?.toLowerCase().includes(q) ||
      i.fechaPreIntCia?.toLowerCase().includes(q) ||
      i.login?.toLowerCase().includes(q),
  )
})

const listaTotalPaginas = computed(() =>
  Math.max(1, Math.ceil(listaFiltrada.value.length / listaPorPagina)),
)

const listaPaginada = computed(() => {
  const inicio = (listaPaginaActual.value - 1) * listaPorPagina
  return listaFiltrada.value.slice(inicio, inicio + listaPorPagina)
})

watch(listaBusqueda, () => {
  listaPaginaActual.value = 1
})

// ── Búsqueda y paginación PASO 3 (diagnósticos)
const diagBusqueda = ref('')
const diagPaginaActual = ref(1)
const diagPorPagina = 5

const diagFiltrados = computed(() => {
  const q = diagBusqueda.value.toLowerCase().trim()
  if (!q) return diagnosticoListadoStore.preintdiagnosticos
  return diagnosticoListadoStore.preintdiagnosticos.filter(
    (d) =>
      d.medico?.toLowerCase().includes(q) ||
      d.esp?.toLowerCase().includes(q) ||
      d.tipo?.toLowerCase().includes(q) ||
      d.cie10?.toLowerCase().includes(q) ||
      d.fecha?.toLowerCase().includes(q),
  )
})

const diagTotalPaginas = computed(() =>
  Math.max(1, Math.ceil(diagFiltrados.value.length / diagPorPagina)),
)

const diagPaginados = computed(() => {
  const inicio = (diagPaginaActual.value - 1) * diagPorPagina
  return diagFiltrados.value.slice(inicio, inicio + diagPorPagina)
})

watch(diagBusqueda, () => {
  diagPaginaActual.value = 1
})

// ── Búsqueda y paginación para tabla de diagnósticos en detalles de internamiento
const diagnosticoDetalle = ref(null)
const diagDetalleBusqueda = ref('')
const diagDetallePaginaActual = ref(1)
const diagDetallePorPagina = 5

const diagDetalleFiltrados = computed(() => {
  const q = diagDetalleBusqueda.value.toLowerCase().trim()
  if (!q) return diagnosticoDetalle.value || []
  return (diagnosticoDetalle.value || []).filter(
    (d) =>
      d.medico?.toLowerCase().includes(q) ||
      d.tipo?.toLowerCase().includes(q) ||
      d.cie?.toLowerCase().includes(q) ||
      d.fecha?.toLowerCase().includes(q),
  )
})

const diagDetalleTotalPaginas = computed(() =>
  Math.max(1, Math.ceil(diagDetalleFiltrados.value.length / diagDetallePorPagina)),
)

const diagDetallePaginados = computed(() => {
  const inicio = (diagDetallePaginaActual.value - 1) * diagDetallePorPagina
  return diagDetalleFiltrados.value.slice(inicio, inicio + diagDetallePorPagina)
})

watch(diagDetalleBusqueda, () => {
  diagDetallePaginaActual.value = 1
})

watch(diagnosticoDetalle, () => {
  diagDetallePaginaActual.value = 1
})

// onMounted agrupado
onMounted(() => {
  if (internamientos.value.length === 0) apiInternamientoStore.loadPreintPendientes()
  if (medicoStore.medicos.length === 0) medicoStore.getMedico()
  if (especialidadStore.especialidades.length === 0) especialidadStore.getEspecialidad()
  if (sucursalStore.sucursales.length === 0) sucursalStore.getSucursal()
  if (liquidadorStore.liquidadores.length === 0) liquidadorStore.getLiquidador()
  if (tipoHabitacionStore.habitaciones.length === 0) tipoHabitacionStore.loadTipoHabitacion()
})
function selectPreinternamiento(numeroCuenta, idInt) {
  console.log('idInt recibido:', idInt)
  apiCuentaPreintStore.loadDetalleCuentaPorNumeroCuenta(numeroCuenta)
  apiFormularioDetalleStore.obtenerDetalleSegundoFormulario(idInt)
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  fechaInternamiento.value = `${yyyy}-${mm}-${dd}`
  const hh = String(now.getHours()).padStart(2, '0')
  const min = String(now.getMinutes()).padStart(2, '0')
  horaInternamiento.value = `${hh}:${min}`
  paso.value = 2
}

const onSeguirClick = async () => {
  const formDataInternamiento = {
    internamiento: {
      idInt: apiFormularioDetalleStore.detalle?.idInt,
      idCtacte: apiCuentaPreintStore.detalleCuenta?.idCtacte,
      fecha: fechaInternamiento.value,
      hora: horaInternamiento.value,
      idMedico: medicoStore.medicoSelected?.idPersonal,
      idEspecialidad: especialidadStore.especialidadSelected?.idEspecialidad,
      tipoInt: tipoInternamiento.value,
      sucursal: sucursal.value,
      paquete: paquete.value,
      nroHab: nroHabitacion.value,
      tipoHab: habitacion.value,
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
    fecha: fechaInternamiento.value,
    hora: horaInternamiento.value,
    estado: 'T',
    cama: cama.value,
  }
  console.log('formDataInternamiento:', formDataInternamiento)
  console.log('formDataHab:', formDataHab)
  try {
    await Promise.all([
      apiInternamientoStore.updateHospInt(formDataInternamiento),
      apiInternamientoStore.registrarHospIntHab(formDataHab),
    ])
    await apiFormularioDetalleStore.obtenerDetalleSegundoFormulario(
      apiFormularioDetalleStore.detalle?.idInt,
    )
    await apiInternamientoStore.loadDetalleInternamiento(apiFormularioDetalleStore.detalle?.idInt)
    successAlert('Se registró los primeros datos correctamente')
    paso.value = 3
  } catch (e) {
    console.error('Error al registrar internamiento:', e)
  }
}

async function cargarDiagnosticos(idInt) {
  if (!idInt) return
  await diagnosticoListadoStore.getpreintdiagnostico(idInt)
}

async function eliminarDiagnostico(diag) {
  const idInt = String(diag?.idInt || apiFormularioDetalleStore.detalle?.idInt || '')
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

    if (diagPaginados.value.length === 0 && diagPaginaActual.value > 1) {
      diagPaginaActual.value--
    }
  }
}

async function finalizarInternamiento() {
  const idInt = String(apiFormularioDetalleStore.detalle?.idInt || '')
  const idCtacte = String(apiCuentaPreintStore.detalleCuenta?.idCtacte || '')

  const ok = await apiInternamientoStore.finalizarInternamiento(idInt, idCtacte)

  if (ok) {
    successAlert('Internamiento finalizado correctamente')
    await apiInternamientoStore.loadPreintPendientes()
    apiCuentaPreintStore.detalleCuenta = null
    apiFormularioDetalleStore.detalle = null
    diagnosticoListadoStore.preintdiagnosticos = []
    paso.value = 1
  } else {
    errorAlert('Error al finalizar internamiento')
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
  async (nuevoDetalle) => {
    if (nuevoDetalle) {
      especialidadInput.value = nuevoDetalle.especialidad || ''
      medicoInput.value = nuevoDetalle.medico || ''
      tipoInternamiento.value = nuevoDetalle.tipoInt || ''
      paquete.value = nuevoDetalle.paquete || ''
      sucursal.value = nuevoDetalle.sucursal || ''
      nroHabitacion.value = nuevoDetalle.nroHab || ''
      habitacion.value = nuevoDetalle.tipoHab || ''
      nombreResponsable.value = nuevoDetalle.responsableNombre || ''
      direccionResponsable.value = nuevoDetalle.responsableDirec || ''
      telefonoResponsable.value = nuevoDetalle.responsableFono || ''
      await cargarDiagnosticos(nuevoDetalle.idInt)
    } else {
      nombreResponsable.value = ''
      direccionResponsable.value = ''
      telefonoResponsable.value = ''
      diagnosticoListadoStore.preintdiagnosticos = []
    }
  },
)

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
  (v) => console.log('Tipo Internamiento seleccionado:', v),
)
watch(
  () => paquete.value,
  (v) => console.log('Paquete seleccionado:', v),
)
watch(
  () => sucursal.value,
  (v) => console.log('Sucursal: ', v),
)
watch(
  () => liquidador.value,
  (v) => console.log('Liquidador id_personal: ', v),
)
watch(
  () => habitacion.value,
  (v) => console.log('Tipo habitación (idServicio): ', v),
)
watch(
  () => cama.value,
  (v) => console.log('Cama seleccionada:', v),
)

// Watch para limpiar búsqueda al cambiar de modo
watch(activeSearchTab, () => {
  cuentaSeleccionada.value = null
  internamientoDetalle.value = null
  diagnosticoDetalle.value = null
  pacienteSearchExecuted.value = false
  formPaciente.value = { modo: 'PACIENTE', apepat: '', apemat: '', nombres: '' }
  formCuenta.value = { modo: 'CUENTA', nroCuenta: '' }
  apiInternamientoStore.internamientosCuenta = []
  currentPage.value = 1
  searchText.value = ''
})

//--------------------------------------------
const cuentaSeleccionada = ref(null)
const internamientoDetalle = ref(null)

//Para botón edición
const idCtacteSeleccionado = ref(null)
const idIntSeleccionado = ref(null)

const searchText = ref('')
const currentPage = ref(1)
const pageSize = 10

async function mostrarDetallesBusqueda(idCtacte, idInt) {
  console.log(`
    INTERNAMIENTO SELECCIONADO
    ---------------------------------
    idCtacte: ${idCtacte},
    idInt: ${idInt},
    Nro. Cuenta: ${internamientos.value.find((i) => i.idCtacte === idCtacte)?.nroCtacte || 'N/A'},
    NombreCompleto: ${internamientos.value.find((i) => i.idCtacte === idCtacte)?.nombreCompleto || 'N/A'}
  `)

  //detalle cuenta store
  await apiInternamientoStore.loadDetalleCuentaCtacte(idCtacte)
  cuentaSeleccionada.value =
    apiInternamientoStore.cuentaDetalleSelected?.data?.[0] ||
    apiInternamientoStore.cuentaDetalleSelected?.[0] ||
    null

  console.log('CUENTA SELECCIONADA:', cuentaSeleccionada.value)

  //Detalles internamineto
  await apiInternamientoStore.loadDetallaInternamientoByIdInt(idInt)
  internamientoDetalle.value =
    apiInternamientoStore.internamientoDetalleSelected?.data?.[0] ||
    apiInternamientoStore.internamientoDetalleSelected?.[0] ||
    null

  console.log('DETALLE INTERNAMIENTO:', internamientoDetalle.value)

  //Detalle diagnósticos
  await apiInternamientoStore.loadDetalleDiagnosticoByIdInt(idInt)
  diagnosticoDetalle.value = apiInternamientoStore.diagnosticoDetalleSelected || []

  console.log('DETALLE DIAGNÓSTICO:', diagnosticoDetalle.value)

  //Para edición
  //GUARDA LOS IDS
  idCtacteSeleccionado.value = idCtacte
  idIntSeleccionado.value = idInt

  console.log('IDs guardados:', idCtacteSeleccionado.value, idIntSeleccionado.value)
}

//Búsqueda MODO PACIENTE
const formPaciente = ref({
  modo: 'PACIENTE',
  apepat: '',
  apemat: '',
  nombres: '',
})
const pacienteSearchExecuted = ref(false)

async function buscarPorPaciente() {
  const apepat = formPaciente.value.apepat?.trim()
  const apemat = formPaciente.value.apemat?.trim()
  const nombres = formPaciente.value.nombres?.trim()

  if (!apepat && !apemat && !nombres) {
    errorAlert('Ingrese al menos un dato')
    return
  }

  const payload = {
    modo: 'PACIENTE',
    apepat: formPaciente.value.apepat || '',
    apemat: formPaciente.value.apemat || '',
    nombres: formPaciente.value.nombres || '',
  }

  await apiInternamientoStore.buscarIntModoPaciente(payload)
  currentPage.value = 1
  pacienteSearchExecuted.value = true
}

function selectInternamiento(idCtacte, idInt) {
  mostrarDetallesBusqueda(idCtacte, idInt)
}

//Modo cuenta
const formCuenta = ref({
  modo: 'CUENTA',
  nroCuenta: '',
})

async function buscarPorCuenta() {
  const nroCuenta = formCuenta.value.nroCuenta.trim()

  if (!nroCuenta) {
    errorAlert('Ingrese un número de cuenta')
    return
  }

  const payload = {
    modo: 'CUENTA',
    nroCuenta,
  }

  //Consumimos api
  await apiInternamientoStore.buscarIntModoCuenta(payload)
  const idCtacteResult = apiInternamientoStore.internamientosCuenta?.[0]?.idCtacte
  const idIntResult = apiInternamientoStore.internamientosCuenta?.[0]?.idInt
  const nroCuentaResult = apiInternamientoStore.internamientosCuenta?.[0]?.nroCuenta

  console.log(`Resultado búsqueda Cuenta:
     idCtacte: ${idCtacteResult},
     idInt: ${idIntResult},
      Nro. Cuenta: ${nroCuentaResult || 'N/A'}
  `)

  //Mostramos los detalles
  mostrarDetallesBusqueda(idCtacteResult, idIntResult)
}

//Editar internamiento

async function mostrarDatosEdicion(idCtacte, idInt) {
  console.log('idCtacte recibido:', idCtacte)
  //await apiCuentaPreintStore.loadDetalleCuentaPorNumeroCuenta(idCtacte)
  //await apiFormularioDetalleStore.obtenerDetalleSegundoFormulario(idInt)--
  //await apiInternamientoStore.loadDetalleCuentaCtacte(idCtacte)

  await editInternamientoStore.loadEdicionInfoInternamiento(idInt)

  console.log(
    `  DATOS PARA EDICIÓN: `,
    // apiInternamientoStore.internamientoDetalleSelected?.[0] || '',
    //apiFormularioDetalleStore.detalle || '',
    editInternamientoStore.edicionInternamientoSelected || '',
  )

  //Rellenar campos de edición
  especialidadInput.value = editInternamientoStore.edicionInternamientoSelected?.especialidad || ''
  medicoInput.value = editInternamientoStore.edicionInternamientoSelected?.medico || ''
  tipoInternamiento.value = editInternamientoStore.edicionInternamientoSelected?.tipoInt || ''
  paquete.value = editInternamientoStore.edicionInternamientoSelected?.paquete || ''
  sucursal.value = editInternamientoStore.edicionInternamientoSelected?.sucursal || ''
  nroHabitacion.value = editInternamientoStore.edicionInternamientoSelected?.nroHab || ''
  habitacion.value = editInternamientoStore.edicionInternamientoSelected?.tipoHab || ''
  cama.value = editInternamientoStore.edicionInternamientoSelected?.cama || ''
}

function editarInternamiento() {
  console.log(`
    ID SELECCIONADO PARA EDICIÓN
    -------------------------
    idCtacte: ${idCtacteSeleccionado.value},
    idInt: ${idIntSeleccionado.value}
  `)

  //apiCuentaPreintStore.loadDetalleCuentaPorNumeroCuenta(numeroCuenta)
  mostrarDatosEdicion(idCtacteSeleccionado.value, idIntSeleccionado.value)
}

//Paginación
const filteredPacientes = computed(() => {
  if (!searchText.value) return internamientos.value
  return internamientos.value.filter((p) =>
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
    class="w-full min-h-screen bg-linear-to-br from-[#eaf6f7] to-[#f8fafc] py-8 px-2 sm:px-6"
  >
    <div class="w-full px-0">
      <div
        class="rounded-3xl border border-slate-100 bg-white shadow-2xl p-0 overflow-hidden w-full transition-all duration-300"
      >
        <!-- Header -->
        <div
          class="bg-linear-to-r from-[#3F8F94] to-[#5bb6b9] px-8 py-10 flex flex-col gap-2 sm:gap-4 sm:flex-row sm:items-center sm:justify-between shadow-lg"
        >
          <div>
            <h1 class="text-3xl font-bold text-white tracking-tight mb-2">Internar Paciente</h1>
            <br />
          </div>
        </div>

        <!-- Tabs principales -->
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

        <!-- Vista: INTERNAMIENTO -->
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
                  v-model="formPaciente.apepat"
                  type="text"
                  placeholder="Apellido paterno"
                  class="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                />
                <input
                  v-model="formPaciente.apemat"
                  type="text"
                  placeholder="Apellido materno"
                  class="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                />
                <input
                  v-model="formPaciente.nombres"
                  type="text"
                  placeholder="Nombres"
                  class="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                />
              </div>
              <div class="pt-2">
                <button
                  @click="buscarPorPaciente"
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
                    v-model="formCuenta.nroCuenta"
                    type="text"
                    placeholder="Ej: 000123456"
                    class="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                  />
                </div>
                <button
                  @click="buscarPorCuenta"
                  type="button"
                  class="inline-flex items-center justify-center rounded-xl bg-[#3F8F94] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#357f83]"
                >
                  Buscar cuenta
                </button>
              </div>
            </article>
          </div>
          <!-- Tabla de resultados solo después de buscar paciente -->
          <div
            v-if="
              activeSearchTab === 'paciente' && pacienteSearchExecuted && internamientos.length > 0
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
                      <th class="px-6 py-3 font-semibold text-center">Nro. Cuenta</th>
                      <th class="px-6 py-3 font-semibold text-center">Paciente</th>
                      <th class="px-6 py-3 font-semibold text-center hidden">Id ctacte</th>
                      <th class="px-6 py-3 font-semibold text-center hidden">Id hosp int</th>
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
                      <td class="px-6 py-3">{{ paciente.nroCtacte }}</td>

                      <td class="px-6 py-3">{{ paciente.nombreCompleto }}</td>
                      <td class="px-6 py-3 hidden">{{ paciente.idCtacte }}</td>
                      <td class="px-6 py-3 hidden">{{ paciente.idInt }}</td>

                      <td class="px-6 py-3">
                        <button
                          @click="selectInternamiento(paciente.idCtacte, paciente.idInt)"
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

          <!--- DATOS INTERNAMIE -->
          <!-- Detalles de la cuenta -->
          <div
            v-if="cuentaSeleccionada"
            class="mt-10 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
          >
            <div class="p-5 sm:p-6 lg:p-8 space-y-8">
              <div>
                <h3 class="text-lg sm:text-xl font-bold text-slate-900 mb-5">
                  Detalles de la cuenta
                </h3>
                <div
                  class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-8 rounded-2xl border border-slate-100 bg-slate-50/70 p-5 sm:p-6"
                >
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="2" y="7" width="20" height="10" rx="2" />
                        <path d="M2 10h20" /></svg
                    ></span>
                    <span class="font-semibold">CtaCte:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      cuentaSeleccionada?.nroCuenta || 'N/A'
                    }}</span>
                  </div>

                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" /></svg
                    ></span>
                    <span class="font-semibold">Fecha Inicio:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      cuentaSeleccionada?.fechaInicio || 'N/A'
                    }}</span>
                  </div>

                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 20c0-4 8-4 8-4s8 0 8 4" /></svg
                    ></span>
                    <span class="font-semibold">Paciente:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      cuentaSeleccionada?.nombrePaciente || 'N/A'
                    }}</span>
                  </div>

                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="4" y="4" width="16" height="16" rx="2" />
                        <circle cx="12" cy="10" r="3" />
                        <path d="M6 18c0-2 4-3 6-3s6 1 6 3" /></svg
                    ></span>
                    <span class="font-semibold">Titular:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      cuentaSeleccionada?.nombreTitular || 'N/A'
                    }}</span>
                  </div>

                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="3" y="7" width="18" height="13" rx="2" />
                        <path d="M16 3v4M8 3v4M3 10h18" /></svg
                    ></span>
                    <span class="font-semibold">Compañía:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      cuentaSeleccionada?.nombreCompania || 'N/A'
                    }}</span>
                  </div>

                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <path d="M9 9h6M9 15h6" /></svg
                    ></span>
                    <span class="font-semibold">Empresa:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      cuentaSeleccionada?.nombreEmpresa || 'N/A'
                    }}</span>
                  </div>

                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M8 12l2 2 4-4" /></svg
                    ></span>
                    <span class="font-semibold">Plan:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      cuentaSeleccionada?.nombrePlan || 'N/A'
                    }}</span>
                  </div>

                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path d="M5 13l4 4L19 7" /></svg
                    ></span>
                    <span class="font-semibold">Atención:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      cuentaSeleccionada?.tipoAtencion || 'N/A'
                    }}</span>
                  </div>

                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4M12 8h.01" /></svg
                    ></span>
                    <span class="font-semibold">Código GGSS:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      cuentaSeleccionada?.codggss || 'N/A'
                    }}</span>
                  </div>

                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          d="M17 18a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v9a2 2 0 002 2h10z"
                        /></svg
                    ></span>
                    <span class="font-semibold">Límite:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      cuentaSeleccionada?.limite || 'N/A'
                    }}</span>
                  </div>
                </div>
              </div>
              <br />
            </div>
          </div>
          <!---Detalles cuenta internamiento -->
          <div
            v-if="internamientoDetalle"
            class="mt-10 rounded-2xl border border-[#3F8F94]/20 bg-white shadow-xl overflow-hidden"
          >
            <div
              class="bg-gradient-to-r from-[#3F8F94]/10 to-[#5bb6b9]/10 border-b border-[#3F8F94]/20 px-6 sm:px-8 py-4"
            >
              <p class="text-lg text-slate-900 mt-1 font-bold">Detalles del internamiento</p>
            </div>

            <div class="p-6 sm:p-8">
              <!-- Resumen -->
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                <div class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm">
                  <p class="text-xs uppercase tracking-wide text-slate-500">Internamiento</p>
                  <p class="text-base sm:text-lg font-bold text-slate-800 mt-1">
                    Fecha: {{ internamientoDetalle?.fecha }} - Hora:
                    {{ internamientoDetalle?.hora }}
                  </p>
                </div>

                <div
                  class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm md:col-span-2 lg:col-span-1"
                >
                  <p class="text-xs uppercase tracking-wide text-slate-500">Médico</p>
                  <p class="text-base sm:text-lg font-bold text-slate-800 mt-1 truncate">
                    {{ internamientoDetalle?.medico || 'N/A' }}
                  </p>
                </div>
                <div
                  class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm md:col-span-2 lg:col-span-1"
                >
                  <p class="text-xs uppercase tracking-wide text-slate-500">Tipo Hab.</p>
                  <p class="text-base sm:text-lg font-bold text-slate-800 mt-1 truncate">
                    {{ internamientoDetalle?.tipoHab || 'N/A' }}
                  </p>
                </div>
                <div
                  class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm md:col-span-2 lg:col-span-1"
                >
                  <p class="text-xs uppercase tracking-wide text-slate-500">Nro Hab.</p>
                  <p class="text-base sm:text-lg font-bold text-slate-800 mt-1 truncate">
                    {{ internamientoDetalle?.nroHab || 'N/A' }}
                  </p>
                </div>
                <div
                  class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm md:col-span-2 lg:col-span-1"
                >
                  <p class="text-xs uppercase tracking-wide text-slate-500">Cama</p>
                  <p class="text-base sm:text-lg font-bold text-slate-800 mt-1 truncate">
                    {{ internamientoDetalle?.cama || 'N/A' }}
                  </p>
                </div>
              </div>

              <br />
              <br />
              <!-- Tabla de Diagnósticos -->
              <div
                v-if="diagnosticoDetalle && diagnosticoDetalle.length > 0"
                class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
              >
                <!-- Header -->
                <div class="px-4 sm:px-5 py-4 bg-[#f6fbfb] border-b border-slate-200 space-y-3">
                  <!-- Fila: retroceder / título / añadir -->
                  <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <div class="justify-self-start">
                      <button
                        type="button"
                        class="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:border-[#3F8F94] hover:text-[#2f6f73] hover:bg-[#f0f8f8] transition"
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
                  </div>

                  <!-- Buscador -->
                  <div class="flex justify-end">
                    <div class="relative w-72">
                      <span
                        class="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          class="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <circle cx="11" cy="11" r="7" stroke-width="2" />
                          <path stroke-linecap="round" stroke-width="2" d="M17 17l3 3" />
                        </svg>
                      </span>
                      <input
                        type="text"
                        placeholder="Buscar diagnóstico..."
                        class="w-72 rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#3F8F94] transition shadow-sm"
                        v-model="diagDetalleBusqueda"
                      />
                    </div>
                  </div>
                </div>

                <!-- Tabla -->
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
                        Tipo
                      </th>
                      <th class="px-4 py-3 border-b border-slate-200 text-left font-semibold">
                        Diagnóst.
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="diagnosticos in diagDetallePaginados"
                      :key="diagnosticos.idDiag"
                      class="hover:bg-slate-50 transition"
                    >
                      <td class="px-4 py-3 border-b border-slate-200">
                        {{ diagnosticos?.fecha }}
                      </td>
                      <td class="px-4 py-3 border-b border-slate-200">
                        {{ diagnosticos?.medico }}
                      </td>
                      <td class="px-4 py-3 border-b border-slate-200">
                        {{ diagnosticos?.tipo }}
                      </td>
                      <td class="px-4 py-3 border-b border-slate-200">
                        {{ diagnosticos?.cie }}
                      </td>
                    </tr>
                    <tr v-if="diagDetalleFiltrados.length === 0">
                      <td colspan="5" class="px-4 py-8 text-center text-slate-500">
                        No se encontró registro
                      </td>
                    </tr>
                  </tbody>
                </table>

                <!-- Footer: paginación + botón finalizar -->
                <div
                  class="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 sm:px-5 py-4"
                >
                  <!-- Paginación -->
                  <div v-if="diagDetalleFiltrados.length > 5" class="flex items-center gap-1">
                    <button
                      type="button"
                      @click="diagDetallePaginaActual > 1 && diagDetallePaginaActual--"
                      :disabled="diagDetallePaginaActual === 1"
                      class="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#3F8F94] hover:text-[#3F8F94] disabled:opacity-40 disabled:cursor-not-allowed"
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
                    </button>
                    <button
                      v-for="p in diagDetalleTotalPaginas"
                      :key="p"
                      type="button"
                      @click="diagDetallePaginaActual = p"
                      class="inline-flex items-center justify-center h-8 w-8 rounded-lg border text-sm font-semibold transition"
                      :class="
                        p === diagDetallePaginaActual
                          ? 'bg-[#3F8F94] border-[#3F8F94] text-white shadow'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-[#3F8F94] hover:text-[#3F8F94]'
                      "
                    >
                      {{ p }}
                    </button>
                    <button
                      type="button"
                      @click="
                        diagDetallePaginaActual < diagDetalleTotalPaginas &&
                        diagDetallePaginaActual++
                      "
                      :disabled="diagDetallePaginaActual === diagDetalleTotalPaginas"
                      class="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#3F8F94] hover:text-[#3F8F94] disabled:opacity-40 disabled:cursor-not-allowed"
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
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>
                    <span class="ml-2 text-xs text-slate-400">
                      {{ (diagDetallePaginaActual - 1) * diagDetallePorPagina + 1 }}–{{
                        Math.min(
                          diagDetallePaginaActual * diagDetallePorPagina,
                          diagDetalleFiltrados.length,
                        )
                      }}
                      de {{ diagDetalleFiltrados.length }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!---Edición de internamiento-->
          <div
            class="mt-10 rounded-2xl border border-[#3F8F94]/20 bg-white shadow-xl overflow-hidden"
          >
            <div
              class="bg-gradient-to-r from-[#99bbdc]/10 to-[#99bbdc]/10 border-b border-[#99bbdc]/20 px-6 sm:px-8 py-4"
            >
              <p class="text-lg text-blue-900 mt-1 font-bold">Edición internamiento</p>
            </div>
            <!-- Formulario de edición -->
            <div class="p-6 sm:p-8">
              <form class="space-y-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <!-- Especialidad -->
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

                  <!-- Médico -->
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

                  <!-- Tipo Internamiento -->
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

                  <!-- Paquete -->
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

                  <!-- Sede -->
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

                  <!-- Nro Habitación -->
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
                  <!-- Tipo Habitación -->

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

                  <!-- Cama -->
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
              </form>
            </div>

            <!-- Edictión tabla diagnóstico -->
            <!-- ── Tabla de Diagnósticos con buscador + paginación ── -->
            <div class="p-6">
              <div class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <!-- Header de la sección -->
                <div class="px-4 sm:px-5 py-4 bg-[#f6fbfb] border-b border-slate-200 space-y-3">
                  <!-- Fila: título / añadir -->
                  <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <div></div>

                    <h4 class="text-base font-bold text-slate-800 text-center">Diagnósticos</h4>

                    <div class="justify-self-end">
                      <button
                        type="button"
                        class="inline-flex items-center gap-2 rounded-xl bg-[#3F8F94] px-4 py-2 text-sm font-semibold text-white shadow-md ring-1 ring-[#3F8F94]/20 transition hover:bg-[#357c80] hover:shadow-lg"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          class="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path d="M12 4v16m8-8H4" />
                        </svg>
                        Añadir
                      </button>
                    </div>
                  </div>

                  <br />

                  <!-- Buscador (visible porque hay más de 5 diagnósticos) -->
                  <div class="flex justify-end">
                    <div class="relative w-72">
                      <span
                        class="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          class="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <circle cx="11" cy="11" r="7" stroke-width="2" />
                          <path stroke-linecap="round" stroke-width="2" d="M17 17l3 3" />
                        </svg>
                      </span>
                      <input
                        type="text"
                        placeholder="Buscar diagnóstico..."
                        class="w-72 rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#3F8F94] transition shadow-sm"
                      />
                    </div>
                  </div>
                </div>

                <!-- Tabla diagnósticos -->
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
                    <!-- Fila 1 -->
                    <tr class="hover:bg-slate-50 transition">
                      <td class="px-4 py-3 border-b border-slate-200">2025-04-01</td>
                      <td class="px-4 py-3 border-b border-slate-200">Dr. Juan Pérez</td>
                      <td class="px-4 py-3 border-b border-slate-200">Medicina Interna</td>
                      <td class="px-4 py-3 border-b border-slate-200">Principal</td>
                      <td class="px-4 py-3 border-b border-slate-200">J06.9</td>
                      <td class="px-4 py-3 border-b border-slate-200 text-center">
                        <button
                          type="button"
                          class="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 hover:text-rose-700 hover:shadow"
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

                    <!-- Fila 2 -->
                    <tr class="hover:bg-slate-50 transition">
                      <td class="px-4 py-3 border-b border-slate-200">2025-04-02</td>
                      <td class="px-4 py-3 border-b border-slate-200">Dra. María López</td>
                      <td class="px-4 py-3 border-b border-slate-200">Cardiología</td>
                      <td class="px-4 py-3 border-b border-slate-200">Secundario</td>
                      <td class="px-4 py-3 border-b border-slate-200">I10</td>
                      <td class="px-4 py-3 border-b border-slate-200 text-center">
                        <button
                          type="button"
                          class="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 hover:text-rose-700 hover:shadow"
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

                    <!-- Fila 3 -->
                    <tr class="hover:bg-slate-50 transition">
                      <td class="px-4 py-3 border-b border-slate-200">2025-04-03</td>
                      <td class="px-4 py-3 border-b border-slate-200">Dr. Carlos Ríos</td>
                      <td class="px-4 py-3 border-b border-slate-200">Traumatología</td>
                      <td class="px-4 py-3 border-b border-slate-200">Principal</td>
                      <td class="px-4 py-3 border-b border-slate-200">S82.0</td>
                      <td class="px-4 py-3 border-b border-slate-200 text-center">
                        <button
                          type="button"
                          class="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 hover:text-rose-700 hover:shadow"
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

                    <!-- Fila 4 -->
                    <tr class="hover:bg-slate-50 transition">
                      <td class="px-4 py-3 border-b border-slate-200">2025-04-04</td>
                      <td class="px-4 py-3 border-b border-slate-200">Dr. Juan Pérez</td>
                      <td class="px-4 py-3 border-b border-slate-200">Pediatría</td>
                      <td class="px-4 py-3 border-b border-slate-200">Secundario</td>
                      <td class="px-4 py-3 border-b border-slate-200">A09</td>
                      <td class="px-4 py-3 border-b border-slate-200 text-center">
                        <button
                          type="button"
                          class="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 hover:text-rose-700 hover:shadow"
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

                    <!-- Fila 5 -->
                    <tr class="hover:bg-slate-50 transition">
                      <td class="px-4 py-3 border-b border-slate-200">2025-04-05</td>
                      <td class="px-4 py-3 border-b border-slate-200">Dra. María López</td>
                      <td class="px-4 py-3 border-b border-slate-200">Ginecología</td>
                      <td class="px-4 py-3 border-b border-slate-200">Principal</td>
                      <td class="px-4 py-3 border-b border-slate-200">N39.0</td>
                      <td class="px-4 py-3 border-b border-slate-200 text-center">
                        <button
                          type="button"
                          class="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 hover:text-rose-700 hover:shadow"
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

                    <!-- Fila 6 -->
                    <tr class="hover:bg-slate-50 transition">
                      <td class="px-4 py-3 border-b border-slate-200">2025-04-06</td>
                      <td class="px-4 py-3 border-b border-slate-200">Dr. Carlos Ríos</td>
                      <td class="px-4 py-3 border-b border-slate-200">Neurología</td>
                      <td class="px-4 py-3 border-b border-slate-200">Secundario</td>
                      <td class="px-4 py-3 border-b border-slate-200">G43.9</td>
                      <td class="px-4 py-3 border-b border-slate-200 text-center">
                        <button
                          type="button"
                          class="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 hover:text-rose-700 hover:shadow"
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
                  </tbody>
                </table>

                <!-- Footer: paginación + botón finalizar -->
                <div
                  class="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 sm:px-5 py-4"
                >
                  <!-- Paginación -->
                  <div class="flex items-center gap-1">
                    <button
                      type="button"
                      disabled
                      class="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#3F8F94] hover:text-[#3F8F94] disabled:opacity-40 disabled:cursor-not-allowed"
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
                    </button>

                    <button
                      type="button"
                      class="inline-flex items-center justify-center h-8 w-8 rounded-lg border text-sm font-semibold transition bg-[#3F8F94] border-[#3F8F94] text-white shadow"
                    >
                      1
                    </button>
                    <button
                      type="button"
                      class="inline-flex items-center justify-center h-8 w-8 rounded-lg border text-sm font-semibold transition border-slate-200 bg-white text-slate-600 hover:border-[#3F8F94] hover:text-[#3F8F94]"
                    >
                      2
                    </button>

                    <button
                      type="button"
                      class="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#3F8F94] hover:text-[#3F8F94]"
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
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>

                    <span class="ml-2 text-xs text-slate-400">1–5 de 6</span>
                  </div>

                  <!-- Botón Finalizar -->
                  <button
                    type="button"
                    class="inline-flex items-center gap-2 rounded-xl bg-[#3F8F94] px-5 py-3 text-sm font-bold text-white shadow hover:bg-[#357c80] transition"
                  >
                    Actualizar diagnóstico
                  </button>
                </div>
              </div>
            </div>
          </div>
          <!-- button edición-->
          <div class="flex justify-center mt-6">
            <button
              @click="editarInternamiento()"
              type="button"
              class="inline-flex items-center gap-2 rounded-xl bg-[#3376b9] px-5 py-3 text-sm font-bold text-white shadow hover:bg-[#0054a8] transition"
            >
              Editar internamiento
            </button>
            <!--- Form Editar-->
          </div>
        </div>

        <!-- Vista: PREINTERNAMIENTOS -->
        <div v-else class="px-4 py-8 sm:px-8 sm:py-10 bg-white">
          <!-- ── PASO 1: Listado ── -->
          <div v-if="paso === 1" class="bg-slate-50/60 rounded-2xl p-6 sm:p-8 shadow-sm">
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
              <!-- Buscador paso 1: solo aparece si hay más de 10 registros -->
              <div
                v-if="internamientos.length > 10"
                class="flex justify-end px-4 py-3 border-b border-slate-100 bg-slate-50/60"
              >
                <div class="relative w-72">
                  <span
                    class="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <circle cx="11" cy="11" r="7" stroke-width="2" />
                      <path stroke-linecap="round" stroke-width="2" d="M17 17l3 3" />
                    </svg>
                  </span>
                  <input
                    v-model="listaBusqueda"
                    type="text"
                    placeholder="Buscar preinternamiento..."
                    class="w-72 rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#3F8F94] transition shadow-sm"
                  />
                </div>
              </div>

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
                  <!-- Sin resultados de búsqueda -->
                  <tr v-else-if="listaBusqueda && listaFiltrada.length === 0">
                    <td colspan="8" class="px-4 py-10 text-center text-slate-400 bg-white">
                      <div class="flex flex-col items-center gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          class="h-8 w-8 text-slate-300"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <circle cx="11" cy="11" r="7" stroke-width="1.5" />
                          <path stroke-linecap="round" stroke-width="1.5" d="M17 17l3 3" />
                        </svg>
                        <span class="text-sm">
                          No se encontraron resultados para "<strong>{{ listaBusqueda }}</strong
                          >"
                        </span>
                      </div>
                    </td>
                  </tr>
                  <!-- Sin datos -->
                  <tr v-else-if="internamientos.length === 0">
                    <td colspan="8" class="px-4 py-8 text-center text-slate-500">
                      Sin resultados por mostrar
                    </td>
                  </tr>
                  <!-- Filas paginadas -->
                  <tr
                    v-else
                    v-for="(item, index) in listaPaginada"
                    :key="item.idInt || index"
                    class="border-t border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    <td class="px-4 py-3">
                      {{ (listaPaginaActual - 1) * listaPorPagina + index + 1 }}
                    </td>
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

              <!-- Footer paginación paso 1 -->
              <div
                v-if="internamientos.length > 10 && listaFiltrada.length > 0"
                class="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-white"
              >
                <div class="flex items-center gap-1">
                  <!-- Anterior -->
                  <button
                    type="button"
                    @click="listaPaginaActual > 1 && listaPaginaActual--"
                    :disabled="listaPaginaActual === 1"
                    class="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#3F8F94] hover:text-[#3F8F94] disabled:opacity-40 disabled:cursor-not-allowed"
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
                  </button>

                  <!-- Números de página -->
                  <button
                    v-for="p in listaTotalPaginas"
                    :key="p"
                    type="button"
                    @click="listaPaginaActual = p"
                    class="inline-flex items-center justify-center h-8 w-8 rounded-lg border text-sm font-semibold transition"
                    :class="
                      listaPaginaActual === p
                        ? 'bg-[#3F8F94] border-[#3F8F94] text-white shadow'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-[#3F8F94] hover:text-[#3F8F94]'
                    "
                  >
                    {{ p }}
                  </button>

                  <!-- Siguiente -->
                  <button
                    type="button"
                    @click="listaPaginaActual < listaTotalPaginas && listaPaginaActual++"
                    :disabled="listaPaginaActual === listaTotalPaginas"
                    class="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#3F8F94] hover:text-[#3F8F94] disabled:opacity-40 disabled:cursor-not-allowed"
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
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>

                  <!-- Contador -->
                  <span class="ml-2 text-xs text-slate-400">
                    {{ (listaPaginaActual - 1) * listaPorPagina + 1 }}–{{
                      Math.min(listaPaginaActual * listaPorPagina, listaFiltrada.length)
                    }}
                    de {{ listaFiltrada.length }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <br />

          <!-- ── PASO 2: Formulario ── -->
          <div
            v-if="paso === 2"
            class="mt-10 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
          >
            <div
              class="flex justify-between items-center px-5 sm:px-6 py-3 border-b border-slate-200 bg-slate-50/80"
            >
              <button
                type="button"
                @click="retrocederPaso"
                class="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:border-[#3F8F94] hover:text-[#2f6f73] hover:bg-[#f0f8f8] transition"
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
              <!-- Detalles de la cuenta -->
              <div>
                <h3 class="text-lg sm:text-xl font-bold text-slate-900 mb-5">
                  Detalles de la cuenta
                </h3>
                <div
                  class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-8 rounded-2xl border border-slate-100 bg-slate-50/70 p-5 sm:p-6"
                >
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="2" y="7" width="20" height="10" rx="2" />
                        <path d="M2 10h20" /></svg
                    ></span>
                    <span class="font-semibold">CtaCte:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.numeroCuenta
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" /></svg
                    ></span>
                    <span class="font-semibold">Fecha Inicio:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.fechaInicio
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 20c0-4 8-4 8-4s8 0 8 4" /></svg
                    ></span>
                    <span class="font-semibold">Paciente:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.paciente
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="4" y="4" width="16" height="16" rx="2" />
                        <circle cx="12" cy="10" r="3" />
                        <path d="M6 18c0-2 4-3 6-3s6 1 6 3" /></svg
                    ></span>
                    <span class="font-semibold">Titular:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.titular
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="3" y="7" width="18" height="13" rx="2" />
                        <path d="M16 3v4M8 3v4M3 10h18" /></svg
                    ></span>
                    <span class="font-semibold">Compañía:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.compania
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <path d="M9 9h6M9 15h6" /></svg
                    ></span>
                    <span class="font-semibold">Empresa:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.empresa
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M8 12l2 2 4-4" /></svg
                    ></span>
                    <span class="font-semibold">Plan:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.plan
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path d="M5 13l4 4L19 7" /></svg
                    ></span>
                    <span class="font-semibold">Atención:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.atencion
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4M12 8h.01" /></svg
                    ></span>
                    <span class="font-semibold">Código GGSS:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.codigoGGSS
                    }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <span class="text-[#3F8F94]"
                      ><svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          d="M17 18a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v9a2 2 0 002 2h10z"
                        /></svg
                    ></span>
                    <span class="font-semibold">Límite:</span>
                    <span class="font-bold text-[#1f6f74]">{{
                      apiCuentaPreintStore.detalleCuenta.limite
                    }}</span>
                  </div>
                </div>
              </div>

              <br />

              <!-- Formulario de internamiento -->
              <div>
                <h3 class="text-lg sm:text-xl font-bold text-[#1f6f74] mb-5">
                  Formulario de Internamiento
                </h3>
                <form class="space-y-6" @submit.prevent="onSeguirClick">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <!-- Especialidad -->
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
                    <!-- Médico -->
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
                    <!-- Tipo Internamiento -->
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
                    <!-- Paquete -->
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
                    <!-- Sede -->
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
                    <!-- Liquidador -->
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
                    <!-- Fecha -->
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
                    <!-- Hora -->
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
                    <!-- Nro Habitación -->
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
                    <!-- Tipo Habitación -->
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
                    <!-- Cama -->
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

                  <!-- Datos del Responsable -->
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

          <br />

          <!-- ── PASO 3: Diagnósticos y finalizar ── -->
          <div
            v-if="paso === 3"
            class="mt-10 rounded-2xl border border-[#3F8F94]/20 bg-white shadow-xl overflow-hidden"
          >
            <!-- Badge paso 3 -->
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
                Paso 3: Finalizar registro de internamiento
              </span>
            </div>

            <div
              class="bg-linear-to-r from-[#3F8F94]/10 to-[#5bb6b9]/10 border-b border-[#3F8F94]/20 px-6 sm:px-8 py-4"
            >
              <p class="text-lg text-slate-600 mt-1">
                Confirmación internamiento y sección de diagnósticos
              </p>
            </div>

            <div class="p-6 sm:p-8">
              <!-- Resumen -->
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                <div
                  v-if="apiInternamientoStore.internamientoSelected"
                  class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm"
                >
                  <p class="text-xs uppercase tracking-wide text-slate-500">Internamiento</p>
                  <p class="text-base sm:text-lg font-bold text-slate-800 mt-1">
                    {{ apiInternamientoStore.internamientoSelected.fechaDiagnostico || '-' }}
                  </p>
                </div>
                <div class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm">
                  <p class="text-xs uppercase tracking-wide text-slate-500">Especialidad</p>
                  <p class="text-base sm:text-lg font-bold text-slate-800 mt-1">
                    {{ apiFormularioDetalleStore.detalle?.especialidad.trim() || '-' }}
                  </p>
                </div>
                <div
                  class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm md:col-span-2 lg:col-span-1"
                >
                  <p class="text-xs uppercase tracking-wide text-slate-500">Médico</p>
                  <p class="text-base sm:text-lg font-bold text-slate-800 mt-1 truncate">
                    {{ apiFormularioDetalleStore.detalle?.medico.trim() || '-' }}
                  </p>
                </div>
                <div
                  v-if="apiInternamientoStore.internamientoSelected"
                  class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm md:col-span-2 lg:col-span-1"
                >
                  <p class="text-xs uppercase tracking-wide text-slate-500">Tipo Hab.</p>
                  <p class="text-base sm:text-lg font-bold text-slate-800 mt-1 truncate">
                    {{ apiInternamientoStore.internamientoSelected.tipoHabitacion || '-' }}
                  </p>
                </div>
                <div
                  v-if="apiInternamientoStore.internamientoSelected"
                  class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm md:col-span-2 lg:col-span-1"
                >
                  <p class="text-xs uppercase tracking-wide text-slate-500">Nro Hab.</p>
                  <p class="text-base sm:text-lg font-bold text-slate-800 mt-1 truncate">
                    {{ apiInternamientoStore.internamientoSelected.nroHabitacion || '-' }}
                  </p>
                </div>
                <div
                  v-if="apiInternamientoStore.internamientoSelected"
                  class="rounded-2xl border border-slate-200 p-4 bg-slate-50/80 shadow-sm md:col-span-2 lg:col-span-1"
                >
                  <p class="text-xs uppercase tracking-wide text-slate-500">Cama</p>
                  <p class="text-base sm:text-lg font-bold text-slate-800 mt-1 truncate">
                    {{ apiInternamientoStore.internamientoSelected.cama || '-' }}
                  </p>
                </div>
              </div>

              <br />

              <!-- ── Tabla de Diagnósticos con buscador + paginación ── -->
              <div class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <!-- Header de la sección -->
                <div class="px-4 sm:px-5 py-4 bg-[#f6fbfb] border-b border-slate-200 space-y-3">
                  <!-- Fila: retroceder / título / añadir -->
                  <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <div class="justify-self-start">
                      <button
                        type="button"
                        @click="retrocederPaso"
                        class="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:border-[#3F8F94] hover:text-[#2f6f73] hover:bg-[#f0f8f8] transition"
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
                          <path d="M12 4v16m8-8H4" />
                        </svg>
                        Añadir
                      </button>
                    </div>

                    <!-- Modal -->
                    <IngresarDiagnosticoModal
                      v-if="mostrarModalDiagnostico"
                      :initial-values="{
                        idInt: apiFormularioDetalleStore.detalle?.idInt || '',
                        idCtacte: apiCuentaPreintStore.detalleCuenta?.idCtacte || '',
                        fechaInternamiento: apiFormularioDetalleStore.detalle?.fechaPre || '',
                        especialidadNombre:
                          apiFormularioDetalleStore.detalle?.especialidad || especialidadInput,
                        especialidadId:
                          especialidadStore.especialidadSelected?.idEspecialidad || '',
                        medicoNombre: apiFormularioDetalleStore.detalle?.medico || medicoInput,
                        medicoId:
                          apiFormularioDetalleStore.detalle?.idMedico ||
                          medicoStore.medicoSelected?.idPersonal ||
                          '',
                      }"
                      @close="cerrarModalDiagnostico"
                      @submit="
                        async () => {
                          await cargarDiagnosticos(apiFormularioDetalleStore.detalle?.idInt)
                        }
                      "
                    />
                  </div>

                  <br />
                  <!-- Buscador paso 3: solo aparece si hay más de 5 diagnósticos -->
                  <div
                    v-if="diagnosticoListadoStore.preintdiagnosticos.length > 5"
                    class="flex justify-end"
                  >
                    <div class="relative w-72">
                      <span
                        class="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          class="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <circle cx="11" cy="11" r="7" stroke-width="2" />
                          <path stroke-linecap="round" stroke-width="2" d="M17 17l3 3" />
                        </svg>
                      </span>
                      <input
                        v-model="diagBusqueda"
                        type="text"
                        placeholder="Buscar diagnóstico..."
                        class="w-72 rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#3F8F94] transition shadow-sm"
                      />
                    </div>
                  </div>
                </div>

                <!-- Tabla diagnósticos -->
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
                    <!-- Sin resultados de búsqueda -->
                    <tr v-if="diagBusqueda && diagFiltrados.length === 0">
                      <td colspan="6" class="px-4 py-10 text-center text-slate-400 bg-white">
                        <div class="flex flex-col items-center gap-2">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-8 w-8 text-slate-300"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <circle cx="11" cy="11" r="7" stroke-width="1.5" />
                            <path stroke-linecap="round" stroke-width="1.5" d="M17 17l3 3" />
                          </svg>
                          <span class="text-sm">
                            No se encontraron diagnósticos para "<strong>{{ diagBusqueda }}</strong
                            >"
                          </span>
                        </div>
                      </td>
                    </tr>
                    <!-- Sin diagnósticos -->
                    <tr v-else-if="!diagnosticoListadoStore.preintdiagnosticos.length">
                      <td colspan="6" class="px-4 py-12 text-center text-slate-500 bg-white">
                        Aún no hay diagnósticos registrados.
                      </td>
                    </tr>
                    <!-- Filas paginadas -->
                    <tr
                      v-else
                      v-for="diag in diagPaginados"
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
                  </tbody>
                </table>

                <!-- Footer: paginación + botón finalizar -->
                <div
                  v-if="diagnosticoListadoStore.preintdiagnosticos.length"
                  class="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 sm:px-5 py-4"
                >
                  <!-- Paginación (solo si hay más de 5) -->
                  <div
                    v-if="diagnosticoListadoStore.preintdiagnosticos.length > 5"
                    class="flex items-center gap-1"
                  >
                    <button
                      type="button"
                      @click="diagPaginaActual > 1 && diagPaginaActual--"
                      :disabled="diagPaginaActual === 1"
                      class="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#3F8F94] hover:text-[#3F8F94] disabled:opacity-40 disabled:cursor-not-allowed"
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
                    </button>
                    <button
                      v-for="p in diagTotalPaginas"
                      :key="p"
                      type="button"
                      @click="diagPaginaActual = p"
                      class="inline-flex items-center justify-center h-8 w-8 rounded-lg border text-sm font-semibold transition"
                      :class="
                        diagPaginaActual === p
                          ? 'bg-[#3F8F94] border-[#3F8F94] text-white shadow'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-[#3F8F94] hover:text-[#3F8F94]'
                      "
                    >
                      {{ p }}
                    </button>
                    <button
                      type="button"
                      @click="diagPaginaActual < diagTotalPaginas && diagPaginaActual++"
                      :disabled="diagPaginaActual === diagTotalPaginas"
                      class="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#3F8F94] hover:text-[#3F8F94] disabled:opacity-40 disabled:cursor-not-allowed"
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
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>
                    <span class="ml-2 text-xs text-slate-400">
                      {{ (diagPaginaActual - 1) * diagPorPagina + 1 }}–{{
                        Math.min(diagPaginaActual * diagPorPagina, diagFiltrados.length)
                      }}
                      de {{ diagFiltrados.length }}
                    </span>
                  </div>
                  <div v-else></div>

                  <!-- Botón Finalizar -->
                  <button
                    type="button"
                    @click="finalizarInternamiento"
                    :disabled="diagnosticoListadoStore.loading"
                    class="inline-flex items-center gap-2 rounded-xl bg-[#3F8F94] px-5 py-3 text-sm font-bold text-white shadow hover:bg-[#357c80] transition"
                  >
                    Finalizar internamiento
                  </button>
                </div>
              </div>
              <!-- fin tabla diagnósticos -->
            </div>
          </div>
          <!-- fin paso 3 -->
        </div>
        <!-- fin vista preinternamientos -->
      </div>
    </div>
  </section>
</template>

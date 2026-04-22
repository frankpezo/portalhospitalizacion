<script setup>
import { ref, onMounted, computed, reactive, watch } from 'vue'
import { especialidadesStore } from '@/stores/especialidad.store'
import { medicosStore } from '@/stores/medico.store'
import { ciesStore } from '@/stores/ciediagnostico.store'
import { buscarPacienteStore } from '@/stores/buscarpaciente.store'
import { preinternamientodiagnosticoStore } from '@/stores/preinternamiento/preinternamientodiagnostico.store'

const props = defineProps({
  initialValues: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits(['close', 'submit'])

const hoy = new Date()
const fechaHoy = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000)
  .toISOString()
  .split('T')[0]

const form = reactive({
  idInt: '',
  fechaInternamiento: fechaHoy,
  idEspecialidad: '',
  idMedico: '',
  especialidad: '',
  medico: '',
  diagnostico: '',
  codigoCie10: '',
  cie10: '',
  otroDiagnostico: '',
})

const cieEsRequerido = computed(() => {
  return !form.otroDiagnostico || form.otroDiagnostico.trim() === ''
})

function cerrar() {
  emit('close')
}

async function agregarDiagnostico() {
  form.especialidad = especialidadInput.value.trim()
  form.medico = medicoInput.value.trim()

  const idCtacteContexto =
    props.initialValues.idCtacte ||
    props.initialValues.idCtaCte ||
    props.initialValues.idCuenta ||
    pacienteStore.detalle?.idCtacte ||
    ''

  if (cieEsRequerido.value && !form.codigoCie10) {
    alert('Debe ingresar un CIE-10 o un diagnóstico alternativo')
    return
  }

  apiPreIntStore.setContextIds({
    idInt: form.idInt || props.initialValues.idInt || props.initialValues.idInternamiento || '',
    idCtacte: idCtacteContexto,
  })

  const payload = { ...form, tipoDiagnostico: tipodiagnostico.value }
  const resultado = await apiPreIntStore.registrarDiagnostico(payload)

  if (resultado?.estado === 'success') {
    emit('submit', { ...payload, resultado })
    cerrar()
  }
}

//Listar las especialidades
const especialidadStore = especialidadesStore()
const especialidadInput = ref('')
const especialidadDropdown = ref(false)

const especialidadesFiltradas = computed(() =>
  especialidadInput.value
    ? especialidadStore.especialidades.filter((e) =>
        String(e?.nombre || '')
          .toLowerCase()
          .includes(String(especialidadInput.value || '').toLowerCase()),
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
  form.idEspecialidad = esp.idEspecialidad
  especialidadStore.especialidadSelected = esp
  especialidadDropdown.value = false

  console.log('Especialidad seleccionada:', esp)
}

//Listar los médicos
const medicoStore = medicosStore()
const medicoInput = ref('')
const medicoDropdown = ref(false)

const medicosFiltrados = computed(() =>
  medicoInput.value
    ? medicoStore.medicos.filter((m) =>
        String(m?.nombre || '')
          .toLowerCase()
          .includes(String(medicoInput.value || '').toLowerCase()),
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
  form.idMedico = med.idPersonal
  medicoStore.medicoSelected = med
  medicoDropdown.value = false
  console.log('Médico seleccionado:', med)
}

function aplicarIniciales() {
  form.idInt =
    props.initialValues.idInt || props.initialValues.idInternamiento || props.initialValues.id || ''

  if (props.initialValues.fechaInternamiento) {
    form.fechaInternamiento = props.initialValues.fechaInternamiento
  }

  if (props.initialValues.especialidadNombre && !especialidadInput.value) {
    especialidadInput.value = props.initialValues.especialidadNombre
    form.idEspecialidad = props.initialValues.especialidadId || ''
  }

  if (props.initialValues.medicoNombre && !medicoInput.value) {
    medicoInput.value = props.initialValues.medicoNombre
    form.idMedico = props.initialValues.medicoId || ''
  }
}

watch(
  () => props.initialValues,
  () => {
    aplicarIniciales()
  },
  { immediate: true, deep: true },
)

watch(
  () => especialidadInput.value,
  (valor) => {
    console.log('watch modal especialidadInput:', valor)
  },
)

watch(
  () => medicoInput.value,
  (valor) => {
    console.log('watch modal medicoInput:', valor)
  },
)

watch(
  () => form.idEspecialidad,
  (valor) => {
    console.log('watch modal idEspecialidad:', valor)
  },
)

watch(
  () => form.idMedico,
  (valor) => {
    console.log('watch modal idMedico:', valor)
  },
)

//Listar los cies
const cieStore = ciesStore()
const cieInput = ref('')
const cieDropdown = ref(false)

const ciesFiltrados = computed(() => {
  const termino = String(cieInput.value || '')
    .trim()
    .toLowerCase()

  if (!termino) {
    return []
  }

  return cieStore.cies.filter((c) => {
    const etiqueta = String(c?.descripcion || c?.nombre || '').toLowerCase()
    const codigo = String(c?.codigo || '').toLowerCase()
    return etiqueta.includes(termino) || codigo.includes(termino)
  })
})

onMounted(() => {
  if (cieStore.cies.length === 0) {
    cieStore.getCie()
  }
})

function seleccionarCie(cie) {
  const etiqueta = String(cie?.descripcion || cie?.nombre || '')
  const codigo = String(cie?.codigo || '')
  const textoSeleccionado = codigo ? `${codigo} - ${etiqueta}` : etiqueta

  cieInput.value = textoSeleccionado
  form.codigoCie10 = codigo
  form.cie10 = etiqueta
  cieStore.cieSelected = cie
  cieDropdown.value = false

  console.log('CIE seleccionado:', cie)
}

//Tipo de diagnóstico
const tipodiagnostico = ref('')
watch(
  () => tipodiagnostico.value,
  (nuevoValor) => {
    console.log('Tipo de diagnóstico seleccionado:', nuevoValor)
  },
)

//Formulario preinternamiento diagnóstico
const pacienteStore = buscarPacienteStore()
const apiPreIntStore = preinternamientodiagnosticoStore()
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
          <div class="space-y-2 lg:col-start-1 lg:row-start-1">
            <label class="block text-sm font-semibold text-slate-700">Fecha internamiento</label>
            <input
              v-model="form.fechaInternamiento"
              type="date"
              class="w-full min-h-13 rounded-xl border border-slate-300 px-4 py-3.5 text-sm focus:border-[#3F8F94] outline-none"
              required
            />
          </div>

          <div class="space-y-2 lg:col-start-2 lg:row-start-1 hidden">
            <label class="block text-sm font-semibold text-slate-700">ID Int</label>
            <input
              v-model="form.idInt"
              type="text"
              class="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-600"
              readonly
            />
          </div>

          <div class="space-y-2 lg:col-start-2 lg:row-start-2">
            <label class="block text-sm font-semibold text-slate-700">Especialidad</label>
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
                v-if="especialidadDropdown && especialidadInput && especialidadesFiltradas.length"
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

          <div class="space-y-2 lg:col-start-1 lg:row-start-2">
            <label class="block text-sm font-semibold text-slate-700">Médico</label>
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

          <div class="space-y-2 lg:col-start-1 lg:row-start-3">
            <p class="text-base font-semibold tracking-wide text-slate-800">Diagnóstico</p>
          </div>

          <div
            class="lg:col-span-2 lg:row-start-4 grid grid-cols-1 lg:grid-cols-[18rem_1fr] gap-6 lg:gap-8"
          >
            <div class="space-y-2">
              <label class="block text-sm font-semibold text-slate-700">Tipo de diagnóstico</label>
              <select
                v-model="tipodiagnostico"
                class="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-[#3F8F94] shadow-sm transition"
                required
              >
                <option value="">Elija</option>
                <option value="D">Definitivo</option>
                <option value="P">Presuntivo</option>
              </select>
            </div>

            <div class="space-y-2">
              <label class="block text-sm font-semibold text-slate-700"> Cie10</label>
              <div class="relative">
                <input
                  type="text"
                  v-model="cieInput"
                  @focus="cieDropdown = true"
                  @input="cieDropdown = true"
                  @blur="() => setTimeout(() => (cieDropdown = false), 150)"
                  class="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-[#3F8F94] shadow-sm transition"
                  placeholder="Ej: A00.0"
                  autocomplete="off"
                  :required="cieEsRequerido"
                />
                <ul
                  v-if="cieDropdown && cieInput && ciesFiltrados.length"
                  class="absolute z-10 w-full bg-white border border-slate-200 rounded-xl mt-1 max-h-60 overflow-y-auto shadow-lg"
                >
                  <li
                    v-for="cie in ciesFiltrados"
                    :key="cie.codigo"
                    @mousedown.prevent="seleccionarCie(cie)"
                    class="px-4 py-2 cursor-pointer hover:bg-[#eaf6f7] transition"
                  >
                    {{ cie.codigo }} - {{ cie.descripcion || cie.nombre }}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!--   <div class="space-y-2">
            <label class="block text-sm font-semibold text-slate-700">Cie10</label>
          </div> -->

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
            :disabled="apiPreIntStore.loading"
            class="rounded-xl bg-linear-to-r from-[#3F8F94] to-[#5bb6b9] px-6 py-3 text-sm font-bold text-white hover:from-[#357c80] hover:to-[#3F8F94] transition"
          >
            {{ apiPreIntStore.loading ? 'Guardando...' : 'Agregar Diagnóstico' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

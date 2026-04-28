import { defineStore } from 'pinia'
import { internamientoService } from '@/services/internamiento/internamiento.service'
import { successAlert, errorAlert } from '@/utils/alert'

export const internamientoStore = defineStore('internamientos', {
  state: () => ({
    internamientos: [],
    internamientosCuenta: [],
    internamientoSelected: null,
    cuentaDetalleSelected: null,
    internamientoDetalleSelected: null,
    diagnosticoDetalleSelected: null,
    loading: false,
  }),

  actions: {
    //Preinternamientos pendientes
    async loadPreintPendientes() {
      this.loading = true
      try {
        const { data } = await internamientoService.getPreintPendientes()
        this.internamientos = data?.data || []
      } catch (e) {
        const msg =
          e?.response?.data?.mensaje ||
          e?.response?.data?.msg ||
          e?.message ||
          'Error al obtener preinternamientos pendientes'
        errorAlert(msg)
      } finally {
        this.loading = false
      }
    },

    //FORMULARIO INTERNAMIENTO PREVIO
    async registrarHospIntHab(formData) {
      this.loading = true

      try {
        const { data } = await internamientoService.postRegistrarHospIntHabApi(formData)

        if (data.estado !== 'success') {
          throw new Error(data.mensaje || 'No se puede registrar')
        }
        return data
      } catch (e) {
        const msg =
          e?.response?.data?.mensaje ||
          e?.response?.data?.msg ||
          e?.message ||
          'Error al obtener preinternamientos pendientes'
        errorAlert(msg)
      } finally {
        this.loading = false
      }
    },

    async updateHospInt(formData) {
      this.loading = true

      try {
        const { data } = await internamientoService.updateHospIntApi(formData)
        return data
      } catch (e) {
        const msg =
          e?.response?.data?.mensaje ||
          e?.response?.data?.msg ||
          e?.message ||
          'Error al obtener preinternamientos pendientes'
        errorAlert(msg)
      } finally {
        this.loading = false
      }
    },

    //DETALLE INTERNAMIENTO HABITACION
    async loadDetalleInternamiento(id) {
      this.loading = true

      try {
        const { data } = await internamientoService.getDetalleInternamiento(id)
        this.internamientoSelected = data.data
      } catch (e) {
        const msg =
          e?.response?.data?.mensaje ||
          e?.response?.data?.msg ||
          e?.message ||
          'Error al mostrar Detalles de hapitaión'
        errorAlert(msg)
      } finally {
        this.loading = false
      }
    },

    //FINALIZAR INTERNAMIENTO
    async finalizarInternamiento(idInt, idCtacte) {
      this.loadPreintPendientes = true

      try {
        const payload = {
          idInt: String(idInt || ''),
          idCtacte: String(idCtacte || ''),
        }

        const { data } = await internamientoService.postFinalizarInternamientoApi(payload)

        if (data.estado !== 'success') {
          throw new Error(data.mensaje || 'No se pudo finalizar el internamiento')
        }

        successAlert(data.mensaje || 'Internamiento finalizado correctamente')
        this.internamientos = []
        this.internamientoSelected = null

        return true
      } finally {
        this.loading = false
      }
    },

    //BUSCAR INTERNAMIENTO

    //Modo paciente
    async buscarIntModoPaciente(formData) {
      this.loading = true
      try {
        const { data } = await internamientoService.postBuscarModoPacienteApi(formData)

        if (data.estado !== 'success') {
          throw new Error(data.mensaje || 'Error en la búsqueda')
        }

        this.internamientos = data.data
      } catch (e) {
        const msg =
          e?.response?.data?.mensaje ||
          e?.response?.data?.msg ||
          e?.message ||
          'Error al buscar modo paciente'
        errorAlert(msg)
      } finally {
        this.loading = false
      }
    },

    //Modo cuenta
    async buscarIntModoCuenta(formData) {
      this.loading = true

      try {
        const { data } = await internamientoService.postBuscarModoCuentaApi(formData)

        if (data.estado !== 'success') {
          throw new Error(data.mensaje || 'Error en la búsqueda')
        }

        this.internamientosCuenta = data.data || []
      } catch (e) {
        const msg =
          e?.response?.data?.mensaje ||
          e?.response?.data?.msg ||
          e?.message ||
          'Error al buscar modo cuenta'
        errorAlert(msg)
      } finally {
        this.loading = false
      }
    },

    //DETALLE CUENTA CTACTE
    async loadDetalleCuentaCtacte(idCtacte) {
      this.loading = true

      try {
        const { data } = await internamientoService.getDetalleCuentaCtacteApi(idCtacte)
        this.cuentaDetalleSelected = data?.data || []
      } catch (e) {
        const msg =
          e?.response?.data?.mensaje ||
          e?.response?.data?.msg ||
          e?.message ||
          'No se puede mostrar detalle cuenta'
        errorAlert(msg)
      } finally {
        this.loading = false
      }
    },

    //DETALLA INTERNAMIENTO
    async loadDetallaInternamientoByIdInt(idInt) {
      this.loading = true

      try {
        const { data } = await internamientoService.getDetalleInternamientoByIdIntApi(idInt)
        this.internamientoDetalleSelected = data?.data || []
      } catch (e) {
        const msg =
          e?.response?.data?.mensaje ||
          e?.response?.data?.msg ||
          e?.message ||
          'No se puede mostrar detalle cuenta'
        errorAlert(msg)
      } finally {
        this.loading = false
      }
    },

    //DETALLE DIAGNOSTICO
    async loadDetalleDiagnosticoByIdInt(idInt) {
      this.loading = true

      try {
        const { data } = await internamientoService.getDetalleDiagnosticoByIdIntApi(idInt)
        this.diagnosticoDetalleSelected = data?.data || []
      } catch (e) {
        const msg =
          e?.response?.data?.mensaje ||
          e?.response?.data?.msg ||
          e?.message ||
          'No se puede mostrar detalle cuenta'
        errorAlert(msg)
      } finally {
        this.loading = false
      }
    },
  },
})

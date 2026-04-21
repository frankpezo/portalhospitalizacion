import { defineStore } from 'pinia'
import { internamientoService } from '@/services/internamiento/internamiento.service'
import { errorAlert } from '@/utils/alert'

export const internamientoStore = defineStore('internamientos', {
  state: () => ({
    internamientos: [],
    internamientoSelected: null,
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
  },
})

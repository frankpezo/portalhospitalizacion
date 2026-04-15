import { defineStore } from 'pinia'
import { responsableHospitalizacionService } from '@/services/internamiento/responsableHospitalizacion.service'
import { errorAlert } from '@/utils/alert'

export const responsableHospitalizacionStore = defineStore('responsable', {
  state: () => ({
    responsable: null,
    loading: false,
  }),

  actions: {
    async loadResponsableHospitalizacion(idInt) {
      this.loading = true

      try {
        const { data } =
          await responsableHospitalizacionService.getResponsablePorInternamiento(idInt)
        this.responsable = data.responsable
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
  },
})

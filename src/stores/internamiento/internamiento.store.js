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
  },
})

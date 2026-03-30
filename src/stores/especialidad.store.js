import { defineStore } from 'pinia'
import { especialidadService } from '@/services/especialidad.service'
import { errorAlert } from '@/utils/alert'

export const especialidadesStore = defineStore('especialidades', {
  state: () => ({
    especialidades: [],
    especialidadSelected: null,
    loading: false,
  }),

  actions: {
    async getEspecialidad() {
      this.loading = true

      try {
        const { data } = await especialidadService.getEspecialidad()
        this.especialidades = data.data
      } catch (e) {
        errorAlert(e.message)
      } finally {
        this.loading = false
      }
    },
  },
})

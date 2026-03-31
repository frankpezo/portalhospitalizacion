import { defineStore } from 'pinia'
import { medicoService } from '@/services/medico.service'
import { errorAlert } from '@/utils/alert'

export const medicosStore = defineStore('medicos', {
  state: () => ({
    medicos: [],
    medicoSelected: null,
    loading: false,
  }),

  actions: {
    async getMedico() {
      this.loading = true

      try {
        const { data } = await medicoService.getMedico()
        this.medicos = data.data
      } catch (e) {
        errorAlert(e.message)
      } finally {
        this.loading = false
      }
    },
  },
})
